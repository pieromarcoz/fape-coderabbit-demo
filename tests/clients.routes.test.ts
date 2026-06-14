/**
 * Unit tests for GET /clients-search route handler.
 *
 * No supertest needed: we mock the ClientService and invoke the express
 * router's handler directly through a lightweight mock req/res pair.
 */
import { Request, Response } from "express";

// Mock ClientService before importing the router so the module-level
// `new ClientService()` receives the mocked constructor.
jest.mock("../src/services/clientService", () => {
  const mockSearchByName = jest.fn();
  return {
    ClientService: jest.fn().mockImplementation(() => ({
      searchByName: mockSearchByName,
    })),
  };
});

import { ClientService } from "../src/services/clientService";

// Helpers to build lightweight mock req/res objects
function makeReq(query: Record<string, unknown> = {}): Partial<Request> {
  return { query } as Partial<Request>;
}

function makeRes() {
  const res: Partial<Response> = {};
  res.json = jest.fn().mockReturnValue(res);
  res.status = jest.fn().mockReturnValue(res);
  return res as Response & { json: jest.Mock; status: jest.Mock };
}

// Retrieve the mock instance created when the router module was loaded
function getMockService() {
  const instance = (ClientService as jest.Mock).mock.results[0]?.value;
  return instance as { searchByName: jest.Mock };
}

// Import router AFTER mocks are in place
import clientsRouter from "../src/routes/clients";

// Reach into the express router's stack to find the /clients-search handler
function getSearchHandler() {
  const stack = (clientsRouter as any).stack as Array<{ route?: { path: string; stack: Array<{ handle: Function }> } }>;
  const layer = stack.find((l) => l.route?.path === "/clients-search");
  if (!layer?.route) throw new Error("Route /clients-search not found in router stack");
  return layer.route.stack[0].handle as (req: Request, res: Response) => Promise<void>;
}

describe("GET /clients-search route handler", () => {
  let handler: (req: Request, res: Response) => Promise<void>;
  let mockSearchByName: jest.Mock;

  beforeAll(() => {
    handler = getSearchHandler();
    mockSearchByName = getMockService().searchByName;
  });

  afterEach(() => jest.clearAllMocks());

  it("calls searchByName with the provided name query parameter", async () => {
    mockSearchByName.mockResolvedValue([]);
    const req = makeReq({ name: "Garcia" });
    const res = makeRes();

    await handler(req as Request, res as Response);

    expect(mockSearchByName).toHaveBeenCalledTimes(1);
    expect(mockSearchByName).toHaveBeenCalledWith("Garcia");
  });

  it("responds with the array returned by searchByName", async () => {
    const clients = [
      { id: 1, document_number: "11111111", full_name: "Ana Garcia", email: "ana@example.com", points: 10 },
    ];
    mockSearchByName.mockResolvedValue(clients);
    const req = makeReq({ name: "Garcia" });
    const res = makeRes();

    await handler(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith(clients);
  });

  it("responds with an empty array when no clients match", async () => {
    mockSearchByName.mockResolvedValue([]);
    const req = makeReq({ name: "Nonexistent" });
    const res = makeRes();

    await handler(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("calls searchByName with undefined when name query param is absent", async () => {
    mockSearchByName.mockResolvedValue([]);
    const req = makeReq({});
    const res = makeRes();

    await handler(req as Request, res as Response);

    // The route casts req.query.name as string; absent param is undefined
    expect(mockSearchByName).toHaveBeenCalledWith(undefined);
  });

  it("calls searchByName with an empty string when name is explicitly empty", async () => {
    mockSearchByName.mockResolvedValue([]);
    const req = makeReq({ name: "" });
    const res = makeRes();

    await handler(req as Request, res as Response);

    expect(mockSearchByName).toHaveBeenCalledWith("");
  });

  it("returns multiple results when searchByName resolves with multiple clients", async () => {
    const clients = [
      { id: 1, document_number: "11111111", full_name: "Ana Lopez", email: "ana@example.com", points: 10 },
      { id: 2, document_number: "22222222", full_name: "Luis Lopez", email: "luis@example.com", points: 20 },
    ];
    mockSearchByName.mockResolvedValue(clients);
    const req = makeReq({ name: "Lopez" });
    const res = makeRes();

    await handler(req as Request, res as Response);

    expect(res.json).toHaveBeenCalledWith(clients);
    const jsonArg = res.json.mock.calls[0][0];
    expect(jsonArg).toHaveLength(2);
  });
});
