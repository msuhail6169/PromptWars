const json = async (url, options = {}) => {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
};

export const api = {
  createLost: (form) => {
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") body.append(key, value);
    });
    return json("/api/lost", { method: "POST", body });
  },
  createFound: (form) => {
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") body.append(key, value);
    });
    return json("/api/found", { method: "POST", body });
  },
  investigate: (caseId) => json(`/api/cases/${caseId}/investigate`, { method: "POST" }),
  myCases: (contact) => json(`/api/my-cases?contact=${encodeURIComponent(contact)}`),
  caseDetails: (id) => json(`/api/cases/${id}`),
  verify: (id, answer) => json(`/api/cases/${id}/verify`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answer })
  }),
  adminLogin: (token) => json("/api/admin/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token })
  }),
  adminData: (token) => json("/api/admin/overview", { headers: { "x-admin-token": token } }),
  adminDecision: (token, claimId, decision) => json(`/api/admin/claims/${claimId}`, {
    method: "PATCH", headers: { "Content-Type": "application/json", "x-admin-token": token },
    body: JSON.stringify({ decision })
  })
};