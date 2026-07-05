/**
 * Generate a human-friendly, unique application number using the pattern
 * TKPS-<year>-<sequence>. The sequence is derived from the count of
 * applications already created in the current year.
 *
 * @param {import('pg').PoolClient | { query: Function }} client
 * @returns {Promise<string>}
 */
export const generateApplicationNumber = async (client) => {
  const year = new Date().getFullYear();
  const { rows } = await client.query(
    `SELECT COUNT(*)::int AS count
       FROM applications
      WHERE application_number LIKE $1`,
    [`TKPS-${year}-%`],
  );
  const next = (rows[0]?.count ?? 0) + 1;
  return `TKPS-${year}-${String(next).padStart(4, '0')}`;
};
