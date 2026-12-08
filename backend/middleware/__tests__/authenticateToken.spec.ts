jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
}));

const jwt = require("jsonwebtoken");
const authenticateToken = require("../authenticateToken");

const createResponse = () => {
  const response = {
    status: jest.fn(),
    json: jest.fn(),
  };
  response.status.mockReturnValue(response);
  return response;
};

describe("authenticateToken", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 401 when no token is provided", () => {
    const request = { headers: { authorization: "", cookie: "" } };
    const response = createResponse();
    const next = jest.fn();

    authenticateToken(request, response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      message: "Token không được cung cấp.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 for an invalid bearer token", () => {
    jwt.verify.mockImplementation((_token, _secret, callback) => {
      callback(new Error("jwt expired"));
    });
    const request = {
      headers: { authorization: "Bearer expired-token", cookie: "" },
    };
    const response = createResponse();
    const next = jest.fn();

    authenticateToken(request, response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      message: "Token không hợp lệ.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("uses a valid bearer token when the access cookie is expired", () => {
    const user = { id: 1, role: "student" };
    jwt.verify.mockImplementation((token, _secret, callback) => {
      if (token === "expired-cookie") callback(new Error("jwt expired"));
      else callback(null, user);
    });
    const request = {
      headers: {
        authorization: "Bearer valid-token",
        cookie: "vesta_access_token=expired-cookie",
      },
    };
    const response = createResponse();
    const next = jest.fn();

    authenticateToken(request, response, next);

    expect(jwt.verify).toHaveBeenNthCalledWith(
      1,
      "expired-cookie",
      process.env.ACCESS_TOKEN_SECRET,
      expect.any(Function),
    );
    expect(request.user).toEqual(user);
    expect(next).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
  });

  it("sets the decoded user and continues for a valid bearer token", () => {
    const user = { id: 1, role: "admin" };
    jwt.verify.mockImplementation((_token, _secret, callback) => {
      callback(null, user);
    });
    const request = {
      headers: { authorization: "Bearer valid-token", cookie: "" },
    };
    const response = createResponse();
    const next = jest.fn();

    authenticateToken(request, response, next);

    expect(request.user).toEqual(user);
    expect(next).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
  });
});
