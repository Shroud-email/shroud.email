defmodule Shroud.Email.SpamEmailScrubberTest do
  use ExUnit.Case, async: true

  alias Shroud.Email.SpamEmailScrubber

  describe "scrub/1" do
    test "strips XML processing instructions without crashing" do
      html =
        ~S(<html><body><p>hi</p><?xml:namespace prefix="o" ns="urn:schemas-microsoft-com:office:office"?></body></html>)

      assert HtmlSanitizeEx.Scrubber.scrub(html, SpamEmailScrubber) == "<p>hi</p>"
    end

    test "strips through each processing instruction's first terminator" do
      html = "<?test a > b\nand c < d?><p>keep</p><?other <b>hidden</b>?>"

      assert HtmlSanitizeEx.Scrubber.scrub(html, SpamEmailScrubber) == "<p>keep</p>"
    end

    test "preserves allowed tags" do
      assert HtmlSanitizeEx.Scrubber.scrub(~S(<p>hello <b>world</b></p>), SpamEmailScrubber) ==
               "<p>hello <b>world</b></p>"
    end
  end
end
