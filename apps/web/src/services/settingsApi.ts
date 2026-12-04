const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:5000";

export type HospitalSettings = {
  hospitalName: string;
  email: string;
  phone: string;
  address: string;
  timezone: string;
  emailNotifications: boolean;
  appointmentReminders: boolean;
  updatedAt?: string;
};

async function handleResponse(
  response: Response
): Promise<HospitalSettings> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message ?? "Unable to process settings"
    );
  }

  return response.json();
}

export const settingsApi = {
  async get(): Promise<HospitalSettings> {
    const response = await fetch(
      `${API_URL}/api/settings`,
      {
        credentials: "include",
      }
    );

    return handleResponse(response);
  },

  async update(
    settings: HospitalSettings
  ): Promise<HospitalSettings> {
    const response = await fetch(
      `${API_URL}/api/settings`,
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      }
    );

    return handleResponse(response);
  },
};