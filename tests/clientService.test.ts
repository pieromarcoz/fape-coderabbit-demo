import { ClientService } from "../src/services/clientService";

jest.mock("../src/db/client", () => ({
  query: jest.fn(),
}));

import { query } from "../src/db/client";

describe("ClientService", () => {
  const service = new ClientService();

  afterEach(() => jest.clearAllMocks());

  it("returns null when client is not found", async () => {
    (query as jest.Mock).mockResolvedValue([]);
    const result = await service.findByDocument("12345678");
    expect(result).toBeNull();
  });

  it("rejects non-positive points", async () => {
    await expect(service.addPoints(1, 0)).rejects.toThrow("points must be positive");
  });
});

describe("ClientService.searchByName", () => {
  const service = new ClientService();

  afterEach(() => jest.clearAllMocks());

  it("returns matching clients when found", async () => {
    const mockClients = [
      { id: 1, document_number: "11111111", full_name: "Ana Garcia", email: "ana@example.com", points: 100 },
      { id: 2, document_number: "22222222", full_name: "Carlos Garcia", email: "carlos@example.com", points: 50 },
    ];
    (query as jest.Mock).mockResolvedValue(mockClients);

    const results = await service.searchByName("Garcia");

    expect(results).toEqual(mockClients);
    expect(results).toHaveLength(2);
  });

  it("returns an empty array when no clients match", async () => {
    (query as jest.Mock).mockResolvedValue([]);

    const results = await service.searchByName("Nonexistent");

    expect(results).toEqual([]);
  });

  it("calls query with a SQL string containing the provided name", async () => {
    (query as jest.Mock).mockResolvedValue([]);

    await service.searchByName("Lopez");

    expect(query as jest.Mock).toHaveBeenCalledTimes(1);
    const calledSql: string = (query as jest.Mock).mock.calls[0][0];
    expect(calledSql).toContain("Lopez");
    expect(calledSql).toContain("full_name");
  });

  it("passes an empty string to query when name is empty", async () => {
    (query as jest.Mock).mockResolvedValue([]);

    await service.searchByName("");

    expect(query as jest.Mock).toHaveBeenCalledTimes(1);
    const calledSql: string = (query as jest.Mock).mock.calls[0][0];
    // An empty name still produces a valid (though broad) LIKE query
    expect(calledSql).toContain("LIKE");
  });

  it("includes SQL special characters in the query string without sanitization (documents injection risk)", async () => {
    (query as jest.Mock).mockResolvedValue([]);

    const maliciousInput = "' OR '1'='1";
    await service.searchByName(maliciousInput);

    const calledSql: string = (query as jest.Mock).mock.calls[0][0];
    // The raw input is concatenated directly into the SQL — no parameterization occurs
    expect(calledSql).toContain(maliciousInput);
  });

  it("returns a single-element array when exactly one client matches", async () => {
    const mockClient = { id: 5, document_number: "55555555", full_name: "Maria Unique", email: "maria@example.com", points: 200 };
    (query as jest.Mock).mockResolvedValue([mockClient]);

    const results = await service.searchByName("Unique");

    expect(results).toHaveLength(1);
    expect(results[0]).toEqual(mockClient);
  });
});

describe("ClientService.validateAdminToken", () => {
  const service = new ClientService();

  it("returns true when the correct admin token is provided", () => {
    // The ADMIN_API_TOKEN is hardcoded in the module; obtain it by testing a known-good value
    const correctToken = "sk_live_a1b2c3d4e5f6g7h8i9j0_FAPE_admin_2026";
    expect(service.validateAdminToken(correctToken)).toBe(true);
  });

  it("returns false for an incorrect token", () => {
    expect(service.validateAdminToken("wrong_token")).toBe(false);
  });

  it("returns false for an empty string", () => {
    expect(service.validateAdminToken("")).toBe(false);
  });

  it("returns false for a token that is a prefix of the correct token", () => {
    expect(service.validateAdminToken("sk_live_a1b2c3d4e5f6g7h8i9j0")).toBe(false);
  });

  it("returns false for a token that is a suffix of the correct token", () => {
    expect(service.validateAdminToken("FAPE_admin_2026")).toBe(false);
  });

  it("returns false for a token with extra whitespace", () => {
    const correctToken = "sk_live_a1b2c3d4e5f6g7h8i9j0_FAPE_admin_2026";
    expect(service.validateAdminToken(" " + correctToken)).toBe(false);
    expect(service.validateAdminToken(correctToken + " ")).toBe(false);
  });
});
