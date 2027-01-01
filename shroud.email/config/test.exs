import Config

# Only in tests, remove the complexity from the password hashing algorithm
config :bcrypt_elixir, :log_rounds, 1

# Configure your database
#
# The MIX_TEST_PARTITION environment variable can be used
# to provide built-in test partitioning in CI environment.
# Run `mix help test` for more information.
config :shroud, Shroud.Repo,
  username: System.get_env("POSTGRES_USER") || "postgres",
  password: System.get_env("POSTGRES_PASSWORD") || "postgres",
  database: System.get_env("POSTGRES_DB") || "shroud_test#{System.get_env("MIX_TEST_PARTITION")}",
  hostname: System.get_env("POSTGRES_HOST") || "localhost",
  port: String.to_integer(System.get_env("POSTGRES_PORT") || "5432"),
  pool: Ecto.Adapters.SQL.Sandbox,
  pool_size: 10

config :shroud, Shroud.Vault,
  ciphers: [
    default: {
      Cloak.Ciphers.AES.GCM,
      tag: "AES.GCM.V1",
      key: Base.decode64!("3ni2dy3ES8g2vaRvws/fZgE+nB2ZqJqcbKbrhNl1NtM="),
      iv_length: 12
    }
  ]

config :shroud, Oban, testing: :manual

# Allow for schema validator startup while parallel tests load modules under coverage.
config :ex_mcp, :json_schema, validation_timeout_ms: 1_000

config :shroud, :mailer,
  smtp_options: [
    port: 2526
  ]

config :shroud,
  app_domain: "app.shroud.test",
  email_domain: "email.shroud.test"

# We don't run a server during test. If one is required,
# you can enable the server option below.
config :shroud, ShroudWeb.Endpoint,
  http: [ip: {127, 0, 0, 1}, port: 4002],
  secret_key_base: "BHTb6VLE2LA4imiaMxrkyjbHP4cfWeCc92SS7SUe/zxpV4BEs5UkyKVrQE48b9MR",
  server: false

# In test we don't send emails.
config :shroud, Shroud.Mailer, adapter: Swoosh.Adapters.Test

# We have tests for our logging, and these require a log level of at least info
config :logger, level: :notice
# But only print errors to the console
config :logger, :console, level: :error

# Initialize plugs at runtime for faster test compilation
config :phoenix, :plug_init_mode, :runtime

config :sentry, test_mode: true

config :shroud,
  notifier_webhook_url: "webhook.com/webhook"

# Used by the billing webhook clients to verify signatures in tests.
config :shroud, :billing,
  stripe_webhook_secret: "whsec_test_secret_123",
  paddle_webhook_secret: "pdl_ntfset_test_secret_123",
  paddle_api_key: "test_key",
  paddle_yearly_price_id: "pri_test_yearly",
  paddle_base_url: "http://localhost:0",
  paddle_client_token: "test_client_token",
  paddle_environment: "sandbox"

# Route Cap verification requests through the Req.Test stub (named
# Shroud.Captcha) so captcha_test.exs can assert on responses without any
# real network calls.
config :shroud, :cap_req_options, plug: {Req.Test, Shroud.Captcha}

config :shroud, :image_req_options, plug: {Req.Test, Shroud.Email.ImageFetcher}
