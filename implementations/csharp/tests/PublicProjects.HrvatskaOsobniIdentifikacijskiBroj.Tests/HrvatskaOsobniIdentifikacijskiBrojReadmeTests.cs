// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
using System.Linq;
using Xunit;

namespace PublicProjects.Tests;

public class HrvatskaOsobniIdentifikacijskiBrojReadmeTests
{
    /// <summary>README: 1. Validate what the user typed</summary>
    [Fact]
    public void Tutorial1()
    {
        var typed = "69435151530";
        if (HrvatskaOsobniIdentifikacijskiBroj.Validate(typed) is null)
        {
            // Accept the value.
        }
        Assert.True(HrvatskaOsobniIdentifikacijskiBroj.IsValid(typed));
    }

    /// <summary>README: 2. Tell the user what is wrong</summary>
    [Fact]
    public void Tutorial2()
    {
        static string Message(HrvatskaOsobniIdentifikacijskiBrojError error) => error switch
        {
                HrvatskaOsobniIdentifikacijskiBrojError.Characters => "This number contains characters that are not allowed.",
                HrvatskaOsobniIdentifikacijskiBrojError.Length => "This number has the wrong number of characters.",
                HrvatskaOsobniIdentifikacijskiBrojError.Checksum => "This number looks mistyped: its check digit does not match.",
                HrvatskaOsobniIdentifikacijskiBrojError.Date => "The date of birth in this number is not a real date.",
                HrvatskaOsobniIdentifikacijskiBrojError.Structure => "This number does not follow the issuing rules.",
            _ => "This number is not valid.",
        };

        var error = HrvatskaOsobniIdentifikacijskiBroj.Validate("\u00a79435151530");
        Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
    }

    /// <summary>README: 3. Keep the validated value</summary>
    [Fact]
    public void Tutorial3()
    {
        static string Record(HrvatskaOsobniIdentifikacijskiBroj id) => $"stored {id.Value.Length} characters";

        var id = HrvatskaOsobniIdentifikacijskiBroj.Parse("69435151530");
        Assert.Equal("69435151530", id.Value);
        Assert.Equal("stored 11 characters", Record(id));
    }

    /// <summary>README: 4. Normalize before storing</summary>
    [Fact]
    public void Tutorial4()
    {
        Assert.Equal("69435151530", HrvatskaOsobniIdentifikacijskiBroj.Compact("69435151530"));
    }

    /// <summary>README: 5. Check many values at once</summary>
    [Fact]
    public void Tutorial5()
    {
        string[] inputs = ["69435151530", "\u00a79435151530", ""];
        var accepted = inputs.Where(HrvatskaOsobniIdentifikacijskiBroj.IsValid).ToArray();
        Assert.Equal(new[] { "69435151530" }, accepted);

        var problems = inputs.Select(HrvatskaOsobniIdentifikacijskiBroj.Validate).Where(error => error is not null).ToArray();
        Assert.Equal(2, problems.Length);
    }

    /// <summary>README: 6. Catch an invalid value</summary>
    [Fact]
    public void Tutorial6()
    {
        var thrown = Assert.Throws<HrvatskaOsobniIdentifikacijskiBrojException>(() => HrvatskaOsobniIdentifikacijskiBroj.Parse("\u00a79435151530"));
        Assert.Equal(HrvatskaOsobniIdentifikacijskiBrojError.Characters, thrown.Error);
        Assert.False(HrvatskaOsobniIdentifikacijskiBroj.TryParse("\u00a79435151530", out _));
    }
}
