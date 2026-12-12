/**
 * Atomic per-type, per-year reference generator: YYYY-TT-NNNNNN (00_OVERVIEW.md §3, DC-02).
 * Must be called inside an active transaction connection (`conn`).
 */
export async function nextRequestReference(conn, { formTypeId, refCode, year = new Date().getUTCFullYear() }) {
  await conn.query(
    `INSERT INTO reference_counter (form_type_id, ref_year, last_serial)
     VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE last_serial = LAST_INSERT_ID(last_serial + 1)`,
    [formTypeId, year]
  );

  const [[row]] = await conn.query(
    'SELECT last_serial FROM reference_counter WHERE form_type_id = ? AND ref_year = ?',
    [formTypeId, year]
  );

  const serial = Number(row.last_serial);
  return formatRequestReference(year, refCode, serial);
}

export function formatRequestReference(year, refCode, serial) {
  return `${year}-${refCode}-${String(serial).padStart(6, '0')}`;
}
