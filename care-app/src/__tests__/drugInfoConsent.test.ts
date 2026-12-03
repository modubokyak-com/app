const mockConsent = jest.fn();
jest.mock("expo-constants", () => ({ __esModule: true, default: { expoConfig: { extra: {
  supabaseUrl: "https://example.invalid", supabaseAnonKey: "test-publishable",
} } } }));
jest.mock("../lib/supabase", () => ({ supabase: {} }));
jest.mock("../lib/medStore", () => ({}));
jest.mock("../lib/healthTransferConsent", () => ({
  requestHealthTransferConsent: (...args: unknown[]) => mockConsent(...args),
}));

import { fetchDrugInfo } from "../lib/drugData";

const originalFetch = global.fetch;
const mockFetch = jest.fn();
beforeEach(() => {
  mockConsent.mockReset();
  mockFetch.mockReset();
  global.fetch = mockFetch;
});
afterAll(() => { global.fetch = originalFetch; });

it("동의가 보류 중이거나 거절되면 약 이름을 네트워크로 보내지 않는다", async () => {
  let answer!: (agreed: boolean) => void;
  mockConsent.mockReturnValue(new Promise<boolean>((resolve) => { answer = resolve; }));
  const pending = fetchDrugInfo("가상 테스트 약");
  await Promise.resolve();
  expect(mockFetch).not.toHaveBeenCalled();
  answer(false);
  await expect(pending).resolves.toBeNull();
  expect(mockConsent).toHaveBeenCalledWith("drug-info");
  expect(mockFetch).not.toHaveBeenCalled();
});

it("동의 후에만 약 이름 한 항목을 AI 프록시에 보낸다", async () => {
  mockConsent.mockResolvedValue(true);
  mockFetch.mockResolvedValue({ ok: true, json: async () => ({ content: "참고 설명" }) });
  await expect(fetchDrugInfo("가상 테스트 약")).resolves.toBe("참고 설명");
  expect(mockFetch).toHaveBeenCalledTimes(1);
  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toBe("https://example.invalid/functions/v1/ai?op=druginfo");
  expect(JSON.parse(options.body)).toEqual({ name: "가상 테스트 약" });
});

it("전송 동의 저장 실패는 네트워크 요청으로 이어지지 않는다", async () => {
  mockConsent.mockRejectedValue(new Error("저장 실패"));
  await expect(fetchDrugInfo("가상 테스트 약")).rejects.toThrow("저장 실패");
  expect(mockFetch).not.toHaveBeenCalled();
});

it("서버 실패를 화면에 알릴 수 있도록 오류를 전달한다", async () => {
  mockConsent.mockResolvedValue(true);
  mockFetch.mockResolvedValue({ ok: false });
  await expect(fetchDrugInfo("가상 테스트 약")).rejects.toThrow("약 설명을 불러오지 못했어요");
});
