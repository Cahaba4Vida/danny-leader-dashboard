const { jsonResponse, requireAdmin } = require("./lib/auth");
const { withClient } = require("./lib/db");

exports.handler = async (event) => {
  const authError = requireAdmin(event);
  if (authError) return authError;

  try {
    const teams = await withClient(async (client) => {
      const { rows } = await client.query(
        "SELECT id, name FROM teams ORDER BY name ASC"
      );
      let rows2 = rows;
      // Ensure virtual 'all' team exists for UI aggregation even if migration not applied.
      if (!rows2.find((r) => r.id === "all")) {
        rows2 = [{ id: "all", name: "All Teams" }, ...rows2];
      }
      return rows2;
    });

    return jsonResponse(200, { ok: true, teams });
  } catch (error) {
    return jsonResponse(500, { ok: false, error: error.message });
  }
};
