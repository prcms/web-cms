import { withTransaction } from '../db/tx.js';
import { configService } from '../services/configService.js';
import { toMysqlDatetime } from '../utils/dates.js';

/**
 * Purges AI chat conversations/messages older than chatbot.retention_days (BR-076).
 * Sets session variable @aau_chat_purge = 1 as required by append-only triggers.
 */
export async function runChatRetentionJob({ asOf = new Date() } = {}) {
  return withTransaction(async (conn) => {
    const retentionDays = Number((await configService.get('chatbot.retention_days', { db: conn })) ?? 180);
    const cutoff = toMysqlDatetime(new Date(asOf.getTime() - retentionDays * 86_400_000));

    await conn.query('SET @aau_chat_purge = 1');
    try {
      const [msgRes] = await conn.query(
        `DELETE cm FROM chat_message cm
           JOIN chat_conversation cc ON cc.conversation_id = cm.conversation_id
          WHERE COALESCE(cc.last_message_at, cc.created_at) < ?`,
        [cutoff]
      );
      const [convRes] = await conn.query(
        'DELETE FROM chat_conversation WHERE COALESCE(last_message_at, created_at) < ?',
        [cutoff]
      );
      return {
        purgedMessages: Number(msgRes.affectedRows ?? 0),
        purgedConversations: Number(convRes.affectedRows ?? 0),
      };
    } finally {
      await conn.query('SET @aau_chat_purge = NULL');
    }
  });
}
