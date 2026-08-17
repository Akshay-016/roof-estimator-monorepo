const API_BASE_URL = "https://roof-estimator-monorepo-b0mf.onrender.com/api";
// Public estimator configuration
export const getConfig = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/config`);

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch configuration");
    }

    return data.data;
  } catch (error) {
    console.error("Get config error:", error.message);
    throw error;
  }
};

// Create public estimate
export const createEstimate = async (estimateData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/estimate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(estimateData),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to create estimate");
    }

    return data;
  } catch (error) {
    console.error("Create estimate error:", error.message);
    throw error;
  }
};

// Admin login
export const loginAdmin = async (credentials) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to login");
    }

    return data;
  } catch (error) {
    console.error("Admin login error:", error.message);
    throw error;
  }
};

// Get current admin configuration
export const getAdminConfig = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/config`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch admin configuration");
    }

    // Return the actual configuration object
    return data.data;
  } catch (error) {
    console.error("Get admin config error:", error.message);
    throw error;
  }
};

// Get captured leads
export const getAdminLeads = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/leads`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch leads");
    }

    return data;
  } catch (error) {
    console.error("Get leads error:", error.message);
    throw error;
  }
};

// Update owner configuration
export const updateAdminConfig = async (token, configData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/config`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(configData),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to update configuration");
    }

    return data;
  } catch (error) {
    console.error("Update config error:", error.message);
    throw error;
  }
};