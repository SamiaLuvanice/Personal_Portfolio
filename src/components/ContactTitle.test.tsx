import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ContactTitle from "./ContactTitle";

const TITLE = "Vamos construir algo relevante?";

/** matchMedia controlável: `setMatches()` simula a troca da preferência com a página aberta. */
let mediaListeners: Array<() => void> = [];
let mediaMatches = false;
const setMatches = (matches: boolean) => {
  mediaMatches = matches;
  act(() => mediaListeners.forEach((listener) => listener()));
};

function mockMedia(matches: boolean) {
  mediaMatches = matches;
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        get matches() {
          return mediaMatches;
        },
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: (_type: string, listener: () => void) => mediaListeners.push(listener),
        removeEventListener: (_type: string, listener: () => void) => {
          mediaListeners = mediaListeners.filter((item) => item !== listener);
        },
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  );
}

/** jsdom não tem PointerEvent: um MouseEvent com `pointerType` cumpre o mesmo papel. */
function pointer(type: string, target: Element, init: { clientX?: number; clientY?: number; pointerType?: string } = {}) {
  const event = new MouseEvent(type, { bubbles: true, clientX: init.clientX ?? 0, clientY: init.clientY ?? 0 });
  Object.defineProperty(event, "pointerType", { value: init.pointerType ?? "mouse" });
  fireEvent(target, event);
}

let frames: FrameRequestCallback[] = [];
let clock = 0;
const flushFrames = (count = 120) => {
  act(() => {
    for (let i = 0; i < count && frames.length; i++) {
      const pending = frames;
      frames = [];
      clock += 1000 / 60;
      pending.forEach((callback) => callback(clock));
    }
  });
};

/** IntersectionObserver controlável: `intersect()` simula a entrada ou saída da tela. */
let observerCallback: IntersectionObserverCallback | null = null;
const disconnect = vi.fn();
const intersect = (isIntersecting: boolean) =>
  act(() => observerCallback?.([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver));

beforeEach(() => {
  frames = [];
  clock = 0;
  mediaListeners = [];
  observerCallback = null;
  disconnect.mockClear();
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect = disconnect;
      takeRecords() {
        return [];
      }
    },
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const title = () => screen.getByRole("heading", { level: 2 });
const root = () => title().parentElement as HTMLElement;

describe("ContactTitle", () => {
  it("é um único h2 com o texto lido uma vez e cópias decorativas ocultas", () => {
    mockMedia(false);
    render(<ContactTitle />);
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(title()).toHaveAccessibleName(TITLE);
    expect(title()).toHaveAttribute("id", "contact-title");
    expect(title().textContent?.trim()).toBe(TITLE);
    const decorative = root().querySelectorAll('[aria-hidden="true"]');
    expect(decorative).toHaveLength(2);
    decorative.forEach((layer) => expect(layer).toHaveTextContent(TITLE));
  });

  it("dispara a entrada ao entrar na tela, uma única vez", () => {
    mockMedia(false);
    render(<ContactTitle />);
    expect(root()).not.toHaveAttribute("data-drawn");
    intersect(false);
    expect(root()).not.toHaveAttribute("data-drawn");
    intersect(true);
    expect(root()).toHaveAttribute("data-drawn", "true");
    expect(disconnect).toHaveBeenCalled();
    intersect(false);
    expect(root()).toHaveAttribute("data-drawn", "true");
  });

  it("com mouse e hover fino, o brilho segue o ponteiro e apaga ao sair", () => {
    mockMedia(true);
    render(<ContactTitle />);
    const host = root();
    vi.spyOn(host, "getBoundingClientRect").mockReturnValue({ left: 100, top: 50, width: 800, height: 300 } as DOMRect);

    pointer("pointermove", host, { clientX: 300, clientY: 150 });
    expect(host).toHaveAttribute("data-glow", "true");
    flushFrames();
    expect(host.style.getPropertyValue("--gx")).toBe("200.0px");
    expect(host.style.getPropertyValue("--gy")).toBe("100.0px");

    pointer("pointermove", host, { clientX: 700, clientY: 250 });
    flushFrames(1);
    const midX = parseFloat(host.style.getPropertyValue("--gx"));
    expect(midX).toBeGreaterThan(200);
    expect(midX).toBeLessThan(600);
    flushFrames();
    expect(host.style.getPropertyValue("--gx")).toBe("600.0px");

    pointer("pointerleave", host);
    expect(host).toHaveAttribute("data-glow", "false");
  });

  it("no toque, não acende o brilho", () => {
    mockMedia(true);
    render(<ContactTitle />);
    pointer("pointermove", root(), { clientX: 300, clientY: 150, pointerType: "touch" });
    expect(root()).not.toHaveAttribute("data-glow", "true");
  });

  it("ao pedir menos movimento com a página aberta, o brilho apaga e o ponteiro deixa de ser seguido", () => {
    mockMedia(true);
    render(<ContactTitle />);
    pointer("pointermove", root(), { clientX: 300, clientY: 150 });
    flushFrames();
    expect(root()).toHaveAttribute("data-glow", "true");

    setMatches(false);
    expect(root()).not.toHaveAttribute("data-glow");
    expect(root().style.getPropertyValue("--gx")).toBe("");
    pointer("pointermove", root(), { clientX: 320, clientY: 160 });
    expect(root()).not.toHaveAttribute("data-glow");

    setMatches(true);
    pointer("pointermove", root(), { clientX: 320, clientY: 160 });
    expect(root()).toHaveAttribute("data-glow", "true");
  });

  it("ao desmontar, solta o ponteiro, a preferência e o observador", () => {
    mockMedia(true);
    const { unmount } = render(<ContactTitle />);
    const host = root();
    const removed = vi.spyOn(host, "removeEventListener");
    unmount();
    expect(removed).toHaveBeenCalledWith("pointermove", expect.any(Function));
    expect(removed).toHaveBeenCalledWith("pointerleave", expect.any(Function));
    expect(mediaListeners).toHaveLength(0);
    expect(disconnect).toHaveBeenCalled();
  });

  it("sem hover fino ou com movimento reduzido, o ponteiro não acende o brilho", () => {
    mockMedia(false);
    render(<ContactTitle />);
    pointer("pointermove", root(), { clientX: 300, clientY: 150 });
    expect(root()).not.toHaveAttribute("data-glow", "true");
    expect(root().style.getPropertyValue("--gx")).toBe("");
  });
});
