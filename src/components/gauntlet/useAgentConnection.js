import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { testAgentEndpoint } from "@/lib/server-fns";

/** The agent the user connected: where it lives, how to reach it, and whether it answered. */
export function useAgentConnection() {
  const [url, setUrlRaw] = useState("");
  const [header, setHeaderRaw] = useState("");
  const [value, setValueRaw] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const test = useServerFn(testAgentEndpoint);

  const reset = () => {
    if (status === "idle") return;
    setStatus("idle");
    setMessage("");
  };
  const setUrl = (v) => {
    setUrlRaw(v);
    reset();
  };
  const setHeader = (v) => {
    setHeaderRaw(v);
    reset();
  };
  const setValue = (v) => {
    setValueRaw(v);
    reset();
  };

  const endpoint = { url: url.trim(), header: header.trim(), value: value.trim() };
  const ready = status === "ok";

  async function check() {
    setStatus("testing");
    setMessage("");
    try {
      const res = await test({ data: endpoint });
      setStatus(res.ok ? "ok" : "error");
      setMessage(res.ok ? "Your agent answered." : res.error);
    } catch (e) {
      setStatus("error");
      setMessage(String(e?.message ?? "Could not reach that address.").slice(0, 200));
    }
  }

  return { url, setUrl, header, setHeader, value, setValue, status, message, ready, check, endpoint };
}