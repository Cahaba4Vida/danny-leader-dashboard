const { jsonResponse, requireAdmin } = require("./lib/auth");
const { parseJsonBody } = require("./lib/request");
const { withClient } = require("./lib/db");

exports.handler = async (event) => {
  const authError = requireAdmin(event);
  if (authError) return authError;

  if (event.httpMethod !== "DELETE") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  const body = parseJsonBody(event) || {};
  const memberId = body.memberId || event.queryStringParameters?.memberId;
  if (!memberId) {
    return jsonResponse(400, { ok: false, error: "memberId is required" });
  }

  try {
    const deleted = await withClient(async (client) => {
      const { rows } = await client.query(
        `DELETE FROM members WHERE id = $1 RETURNING id`,
        [memberId]
      );
      return rows[0];
    });

    if (!deleted) return jsonResponse(404, { ok: false, error: "Member not found" });
    return jsonResponse(200, { ok: true, memberId: deleted.id });
  } catch (error) {
    return jsonResponse(500, { ok: false, error: error.message });
  }
};
