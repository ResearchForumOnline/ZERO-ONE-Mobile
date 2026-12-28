import { describe, expect, it, vi } from "vitest";
import { backAction, bindDeviceBack, checkSummary, sharedCheck } from "./navigation";

const clear = {workspace:false, reset:false, bookmarks:false, guide:false, checklist:false, help:false, news:false};
const home = {hardware:true, ready:true, home:true, history:false, note:"saved" as const, elapsedMs:400};

describe("device Back and Escape", () => {
  it("closes at most the topmost layer and never exits from Escape or an unsaved note", () => {
    const order = ["workspace", "reset", "bookmarks", "guide", "checklist", "help", "news"] as const;
    let tested = 0;
    for (let mask=0; mask<128; mask++) {
      const s = {...clear};
      for (let i=0; i<order.length; i++) s[order[i]] = Boolean(mask & (1<<i));
      for (const note of ["idle","saved","saving","error"] as const) {
        for (let flags=0; flags<32; flags++) {
          const d = {hardware:!!(flags&1), ready:!!(flags&2), home:!!(flags&4),
            history:!!(flags&8), elapsedMs:(flags&16) ? 399 : 400, note};
          const expected = order.find(key => s[key]) ??
            (!d.hardware || !d.ready ? "stay" : !d.home ? "home" :
              d.history || d.elapsedMs<400 ? "stay" : note==="saving" ? "saving" :
              note==="error" ? "recover-note" : "exit");
          if (backAction(s,d)!==expected) throw new Error(JSON.stringify({mask,d,expected}));
          tested++;
        }
      }
    }
    expect(tested).toBe(16384);
    expect(backAction(clear,{...home, elapsedMs:Number.NaN})).toBe("stay");
  });

  it("retires a pending Capacitor listener on unmount even if the promise resolves later", async () => {
    const handler = vi.fn();
    const remove = vi.fn(async () => {});
    let emit!: (e: {canGoBack:boolean}) => void;
    let finish!: (handle: {remove:typeof remove}) => void;
    const cleanup = bindDeviceBack((listener) => {
      emit=listener;
      return new Promise(resolve => { finish=resolve; });
    }, handler);
    cleanup();
    emit({canGoBack:false});
    finish({remove});
    await Promise.resolve();
    cleanup();
    emit({canGoBack:false});
    expect(handler).not.toHaveBeenCalled();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("uses current actions and does not assume missing history means permission to exit", async () => {
    let emit!: (e: {canGoBack:boolean}) => void;
    const remove = vi.fn(async () => {});
    const changes: string[] = [];
    let visible = {...clear, reset:true};
    const cleanup = bindDeviceBack(async cb => { emit=cb; return {remove}; }, history => {
      changes.push(backAction(visible, {...home, history}));
    });
    await Promise.resolve();
    emit({canGoBack:false});
    visible = {...clear};
    emit({} as {canGoBack:boolean});
    emit({canGoBack:true});
    emit({canGoBack:false});
    cleanup(); cleanup();
    emit({canGoBack:false});
    expect(changes).toEqual(["reset","stay","stay","exit"]);
    expect(remove).toHaveBeenCalledTimes(1);
  });
});

describe("on-demand service summaries", () => {
  it("never reports a complete result while part of a batch is missing", () => {
    const flags = ["checking", "idle", "reachable", "unreachable"] as const;
    for (let mask=0; mask<16; mask++) {
      const subset = flags.filter((_, index) => mask & (1<<index));
      const expected = mask&1 ? "checking" : !(mask&12) ? "idle" :
        mask&2 || (mask&12)===12 ? "mixed" : mask&4 ? "ok" : "bad";
      expect(checkSummary(subset).tone).toBe(expected);
    }
    expect(checkSummary([undefined, "reachable"]).label).toContain("incomplete");
    expect(checkSummary(["reachable", "reachable", "unreachable"]).label).toContain("2 reachable");
  });

  it("shares rapid taps and allows a later retry, including after a failure", async () => {
    let finish!: () => void;
    const start = vi.fn<() => Promise<void>>()
      .mockImplementationOnce(() => new Promise(done => { finish = done; }))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(undefined);
    const check = sharedCheck(start);
    const first = check();
    expect(check()).toBe(first);
    await Promise.resolve();
    expect(start).toHaveBeenCalledTimes(1);
    finish();
    await first;
    await expect(check()).rejects.toThrow("offline");
    await check();
    expect(start).toHaveBeenCalledTimes(3);
  });
});
