"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { Address } = require("@haraka/email-address");
const { Pool } = require("pg");
const constants = require("@haraka/constants");

test("only local bounce reports bypass public MX delivery", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "shroud-route-"));
  const previous = {
    HARAKA: process.env.HARAKA,
    EMAIL_DOMAIN: process.env.EMAIL_DOMAIN,
    WITHOUT_CONFIG_CACHE: process.env.WITHOUT_CONFIG_CACHE,
  };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    require("haraka-config/lib/watch").closeAll();
    fs.rmSync(root, { recursive: true, force: true });
  });
  fs.mkdirSync(path.join(root, "config"));
  fs.symlinkSync(
    path.join(__dirname, "../plugins"),
    path.join(root, "plugins"),
  );
  const forwarder = path.join(root, "config/smtp_forward.ini");
  fs.writeFileSync(
    forwarder,
    "host=private.example\nport=2526\nenable_tls=false\n",
  );
  process.env.HARAKA = root;
  process.env.EMAIL_DOMAIN = "BASE.EXAMPLE";
  const plugins = require("Haraka/plugins");
  plugins.load_plugin("rcpt_to.in_host_list_shroud");
  plugins.load_plugin("queue/smtp_forward");
  const query = t.mock.method(Pool.prototype, "query", (_sql, cb) => {
    cb(null, { rows: [{ domain: "verified.example" }] });
  });

  function route(domain, sender = "<>") {
    return new Promise((resolve) => {
      const hmail = {
        todo: { mail_from: new Address(sender), notes: new Map() },
        logdebug() {},
        loginfo() {},
        route_respond(code, result) {
          resolve({ code, ...result?.relay });
        },
      };
      plugins.run_hooks("route", hmail, { domain });
    });
  }

  const local = {
    code: constants.ok,
    host: "private.example",
    port: 2526,
    tls: "none",
  };
  assert.deepEqual(await route("base.example"), local);
  assert.deepEqual(await route("VERIFIED.example"), local);
  assert.equal((await route("external.example")).code, constants.cont);
  assert.equal(
    (await route("base.example", "sender@elsewhere.example")).code,
    constants.cont,
  );
  query.mock.mockImplementation((_sql, cb) => cb(null, { rows: [] }));
  assert.equal((await route("verified.example")).code, constants.cont);
  query.mock.mockImplementation((_sql, cb) => cb(new Error("offline")));
  assert.equal((await route("verified.example")).code, constants.denysoft);
  assert.deepEqual(await route("base.example"), local);

  process.env.WITHOUT_CONFIG_CACHE = "1";
  fs.writeFileSync(forwarder, "port=2526\n");
  assert.equal((await route("base.example")).code, constants.denysoft);
});
