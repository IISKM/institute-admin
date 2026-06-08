import type { IResponse } from "@/types/api";
import type { ICertificate } from "@/types/certificate";
import https from "@/utils/https";

// --- PRE-SEEDED MOCK CERTIFICATES ---
const DEFAULT_MOCK_CERTIFICATES: ICertificate[] = [
  {
    id: "cert-1",
    certificateNumber: "IISKM-CERT-2026-0043",
    user: {
      id: "user-1",
      fullName: "Chidi Eze",
      email: "chidi.eze@example.com",
    },
    event: {
      id: "event-1",
      title: "International Knowledge Management Summit 2026",
      eventType: "conference",
    },
    branch: {
      id: "mock-branch-1",
      name: "Lagos Headquarters",
      code: "LOS",
    },
    referralsCount: 5,
    referredUsers: [
      { fullName: "Amina Bello", email: "amina.bello@example.com", date: "2026-06-01" },
      { fullName: "John Doe", email: "john.doe@example.com", date: "2026-06-02" },
      { fullName: "David Adeleke", email: "david.adeleke@example.com", date: "2026-06-03" },
      { fullName: "Sarah Connor", email: "sarah.connor@example.com", date: "2026-06-04" },
      { fullName: "Jane Smith", email: "jane.smith@example.com", date: "2026-06-05" },
    ],
    status: "issued",
    issuedAt: new Date("2026-06-05T10:00:00Z"),
    createdAt: new Date("2026-06-01T09:00:00Z"),
    updatedAt: new Date(),
  },
  {
    id: "cert-2",
    certificateNumber: "IISKM-CERT-2026-0091",
    user: {
      id: "user-2",
      fullName: "Amina Bello",
      email: "amina.bello@example.com",
    },
    event: {
      id: "event-2",
      title: "Webinar: Generative AI & Knowledge Graphs",
      eventType: "webinar",
    },
    branch: {
      id: "mock-branch-2",
      name: "Abuja Office",
      code: "ABJ",
    },
    referralsCount: 2,
    referredUsers: [
      { fullName: "Chidi Eze", email: "chidi.eze@example.com", date: "2026-06-06" },
      { fullName: "Jane Smith", email: "jane.smith@example.com", date: "2026-06-07" },
    ],
    status: "pending",
    createdAt: new Date("2026-06-06T14:30:00Z"),
    updatedAt: new Date(),
  },
  {
    id: "cert-3",
    certificateNumber: "IISKM-CERT-2026-0012",
    user: {
      id: "user-5",
      fullName: "David Adeleke",
      email: "david.adeleke@example.com",
    },
    event: {
      id: "event-3",
      title: "Workshop: Building Collaborative Workspaces",
      eventType: "workshop",
    },
    branch: {
      id: "mock-branch-3",
      name: "Port Harcourt Chapter",
      code: "PHC",
    },
    referralsCount: 1,
    referredUsers: [
      { fullName: "Sarah Connor", email: "sarah.connor@example.com", date: "2026-05-09" },
    ],
    status: "issued",
    issuedAt: new Date("2026-05-10T12:00:00Z"),
    createdAt: new Date("2026-05-09T11:00:00Z"),
    updatedAt: new Date(),
  },
  {
    id: "cert-4",
    certificateNumber: "IISKM-CERT-2026-0105",
    user: {
      id: "user-4",
      fullName: "Sarah Connor",
      email: "sarah.connor@example.com",
    },
    event: {
      id: "event-4",
      title: "Annual General Assembly & Awards 2026",
      eventType: "seminar",
    },
    branch: {
      id: "mock-branch-4",
      name: "Ibadan Branch",
      code: "IBA",
    },
    referralsCount: 0,
    referredUsers: [],
    status: "revoked",
    issuedAt: new Date("2026-06-04T15:00:00Z"),
    revokedAt: new Date("2026-06-05T09:00:00Z"),
    createdAt: new Date("2026-06-03T18:00:00Z"),
    updatedAt: new Date(),
  },
];

class CertificateService {
  private baseUrl = "/certificate";

  private getLocalStorageCertificates(): ICertificate[] {
    try {
      const stored = localStorage.getItem("iiskm_custom_certificates");
      if (stored) {
        return JSON.parse(stored).map((cert: any) => ({
          ...cert,
          createdAt: new Date(cert.createdAt),
          updatedAt: new Date(cert.updatedAt),
          issuedAt: cert.issuedAt ? new Date(cert.issuedAt) : undefined,
          revokedAt: cert.revokedAt ? new Date(cert.revokedAt) : undefined,
        }));
      }
    } catch (err) {
      console.error("Failed to parse custom certificates", err);
    }
    // Set seeds to localStorage if none exist
    localStorage.setItem("iiskm_custom_certificates", JSON.stringify(DEFAULT_MOCK_CERTIFICATES));
    return DEFAULT_MOCK_CERTIFICATES;
  }

  private saveToLocalStorage(certificates: ICertificate[]) {
    localStorage.setItem("iiskm_custom_certificates", JSON.stringify(certificates));
  }

  async findAll(): Promise<IResponse<ICertificate[]>> {
    // Attempt API call first, but fallback to local storage registry
    try {
      const response = await https.get({
        url: this.baseUrl,
      });
      if (response && response.success && response.data && response.data.length > 0) {
        return response;
      }
    } catch (e) {
      // API call failed, fallback to local storage
    }
    
    return {
      success: true,
      message: "Certificates listed from local store",
      data: this.getLocalStorageCertificates(),
    };
  }

  async create(payload: Partial<ICertificate>): Promise<IResponse<ICertificate>> {
    let resultCertificate: ICertificate | null = null;
    
    try {
      const response = await https.post({
        url: this.baseUrl,
        body: payload,
      });
      if (response && response.success && response.data) {
        resultCertificate = response.data;
      }
    } catch (e) {
      // Catch network errors and generate local mock cert
    }

    if (!resultCertificate) {
      // Local creation
      const list = this.getLocalStorageCertificates();
      const serial = String(list.length + 1).padStart(4, "0");
      const num = `IISKM-CERT-2026-${serial}`;
      
      const newCert: ICertificate = {
        id: `cert-local-${Date.now()}`,
        certificateNumber: num,
        user: (payload.user || { fullName: "Unknown Recipient", email: "" }) as any,
        event: (payload.event || { title: "General Event", eventType: "seminar" }) as any,
        branch: (payload.branch || { name: "General Branch", code: "GEN" }) as any,
        referralsCount: payload.referralsCount || 0,
        referredUsers: payload.referredUsers || [],
        status: payload.status || "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
        issuedAt: payload.status === "issued" ? new Date() : undefined,
      };

      list.unshift(newCert);
      this.saveToLocalStorage(list);
      resultCertificate = newCert;
    }

    return {
      success: true,
      message: "Certificate generated successfully",
      data: resultCertificate,
    };
  }

  async updateStatus(id: string, status: "issued" | "revoked" | "pending"): Promise<IResponse<ICertificate>> {
    let updatedCertificate: ICertificate | null = null;

    try {
      const response = await https.patch({
        url: `${this.baseUrl}/${id}/status`,
        body: { status },
      });
      if (response && response.success && response.data) {
        updatedCertificate = response.data;
      }
    } catch (e) {
      // Catch network error and update locally
    }

    if (!updatedCertificate) {
      const list = this.getLocalStorageCertificates();
      const idx = list.findIndex((c) => c.id === id);
      if (idx !== -1) {
        list[idx] = {
          ...list[idx],
          status,
          updatedAt: new Date(),
          issuedAt: status === "issued" ? new Date() : list[idx].issuedAt,
          revokedAt: status === "revoked" ? new Date() : list[idx].revokedAt,
        };
        this.saveToLocalStorage(list);
        updatedCertificate = list[idx];
      }
    }

    if (!updatedCertificate) {
      return {
        success: false,
        message: `Certificate with ID ${id} not found`,
      };
    }

    return {
      success: true,
      message: `Certificate status updated to ${status}`,
      data: updatedCertificate,
    };
  }
}

export default new CertificateService();
