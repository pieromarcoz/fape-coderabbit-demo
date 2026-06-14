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
