using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

internal static class GymHomeLauncher
{
    [STAThread]
    private static void Main()
    {
        try
        {
            string dataDirectory = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "GymHome");
            Directory.CreateDirectory(dataDirectory);
            string page = Path.Combine(dataDirectory, "GymHome.html");
            using (Stream resource = Assembly.GetExecutingAssembly().GetManifestResourceStream("GymHome.html"))
            using (FileStream output = File.Create(page))
            {
                resource.CopyTo(output);
            }

            string browser = FindBrowser();
            if (browser == null)
            {
                Process.Start(new ProcessStartInfo(page) { UseShellExecute = true });
                return;
            }

            string url = new Uri(page).AbsoluteUri;
            string browserData = Path.Combine(dataDirectory, "Browser");
            string arguments = "--no-first-run --no-default-browser-check --user-data-dir=\"" +
                browserData + "\" --app=\"" + url + "\"";
            Process.Start(new ProcessStartInfo(browser, arguments) { UseShellExecute = false });
        }
        catch (Exception error)
        {
            MessageBox.Show("Não foi possível abrir o GymHome.\n\n" + error.Message,
                "GymHome", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private static string FindBrowser()
    {
        string[] roots = {
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
        };
        string[] paths = {
            @"Microsoft\Edge\Application\msedge.exe",
            @"Google\Chrome\Application\chrome.exe"
        };
        foreach (string path in paths)
        {
            foreach (string root in roots)
            {
                if (String.IsNullOrEmpty(root)) continue;
                string candidate = Path.Combine(root, path);
                if (File.Exists(candidate)) return candidate;
            }
        }
        return null;
    }
}
