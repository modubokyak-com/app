const mockValues = new Map<string, string>();
const mockAlert = jest.fn();
let mockPatientId: string | null = null;

jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((key: string) => Promise.resolve(mockValues.get(key) ?? null)),
    setItem: jest.fn((key: string, value: string) => { mockValues.set(key, value); return Promise.resolve(); }),
    removeItem: jest.fn((key: string) => { mockValues.delete(key); return Promise.resolve(); }),
  },
}));
jest.mock("react-native", () => ({ Alert: { alert: (...args: unknown[]) => mockAlert(...args) } }));
jest.mock("../lib/storage", () => ({ getPatientId: jest.fn(() => Promise.resolve(mockPatientId)) }));

import {
  DISCLOSURE_SCOPES, clearHealthTransferConsents, hasHealthTransferConsent, healthTransferDisclosure, requestHealthTransferConsent,
} from "../lib/healthTransferConsent";

beforeEach(() => {
  mockValues.clear();
  mockAlert.mockReset();
  mockPatientId = null;
});

it("사진과 약 이름의 AI 전송 범위를 분리하고 항목·수신자를 적는다", () => {
  expect(Object.keys(DISCLOSURE_SCOPES)).toEqual(["photo-ocr", "drug-info"]);
  expect(healthTransferDisclosure("photo-ocr").title).toContain("사진");
  expect(healthTransferDisclosure("photo-ocr").message).toContain("사진");
  expect(healthTransferDisclosure("photo-ocr").message).toContain("OpenAI");
  expect(healthTransferDisclosure("drug-info").message).toContain("약 이름");
  expect(healthTransferDisclosure("drug-info").message).toContain("OpenAI");
});

it("사진 동의가 있어도 약 이름의 AI 전송에는 별도 동의가 필요하다", async () => {
  mockAlert.mockImplementation((_title, _message, buttons) => buttons[1].onPress());
  await requestHealthTransferConsent("photo-ocr");
  await expect(hasHealthTransferConsent("drug-info")).resolves.toBe(false);
  await requestHealthTransferConsent("drug-info");
  expect(mockAlert).toHaveBeenCalledTimes(2);
});

it("명시적으로 동의한 동일 계정에서만 재사용한다", async () => {
  mockPatientId = "patient-a";
  mockAlert.mockImplementation((_title, _message, buttons) => buttons[1].onPress());
  await expect(requestHealthTransferConsent("photo-ocr")).resolves.toBe(true);
  await expect(hasHealthTransferConsent("photo-ocr")).resolves.toBe(true);
  expect(mockAlert).toHaveBeenCalledTimes(1);

  await expect(requestHealthTransferConsent("photo-ocr")).resolves.toBe(true);
  expect(mockAlert).toHaveBeenCalledTimes(1);

  mockPatientId = "patient-b";
  await expect(hasHealthTransferConsent("photo-ocr")).resolves.toBe(false);
});

it("거절하면 동의를 저장하지 않는다", async () => {
  mockAlert.mockImplementation((_title, _message, buttons) => buttons[0].onPress());
  await expect(requestHealthTransferConsent("photo-ocr")).resolves.toBe(false);
  await expect(hasHealthTransferConsent("photo-ocr")).resolves.toBe(false);
});

it("동의창이 열린 뒤 계정을 바꾸면 이전 계정의 전송을 허용하지 않는다", async () => {
  mockPatientId = "patient-a";
  let agree!: () => void;
  let shown!: () => void;
  const promptShown = new Promise<void>((resolve) => { shown = resolve; });
  mockAlert.mockImplementation((_title, _message, buttons) => { agree = buttons[1].onPress; shown(); });
  const pending = requestHealthTransferConsent("drug-info");
  await promptShown;
  mockPatientId = "patient-b";
  agree();
  await expect(pending).resolves.toBe(false);
  await expect(hasHealthTransferConsent("drug-info")).resolves.toBe(false);
});

it("동의창이 열린 뒤 로그아웃 정리가 실행되면 늦은 동의를 무효화한다", async () => {
  let agree!: () => void;
  let shown!: () => void;
  const promptShown = new Promise<void>((resolve) => { shown = resolve; });
  mockAlert.mockImplementation((_title, _message, buttons) => { agree = buttons[1].onPress; shown(); });
  const pending = requestHealthTransferConsent("drug-info");
  await promptShown;
  await clearHealthTransferConsents();
  agree();
  await expect(pending).resolves.toBe(false);
});

it("로그아웃·계정 전환 정리를 위해 저장된 동의를 지울 수 있다", async () => {
  mockAlert.mockImplementation((_title, _message, buttons) => buttons[1].onPress());
  await requestHealthTransferConsent("photo-ocr");
  await expect(hasHealthTransferConsent("photo-ocr")).resolves.toBe(true);
  await clearHealthTransferConsents();
  await expect(hasHealthTransferConsent("photo-ocr")).resolves.toBe(false);
});
