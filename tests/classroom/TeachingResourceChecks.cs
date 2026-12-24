using System.IO;
using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using EduCast.Classroom;
using EduCast.Studio;
using Microsoft.Web.WebView2.Wpf;

internal static partial class Checks
{
    private static void BundledTeachingResources()
    {
        using var resources = new TeachingResources();
        foreach (var tool in Enum.GetValues<TeachingResource>())
            Assert(File.Exists(resources.Open(tool).Path), $"missing bundled resource {tool}");
        var (path, view) = resources.Open(TeachingResource.WorldGlobe);
        Assert(view == "globe" && resources.Contains(path));
        var folder = Path.GetDirectoryName(path)!;
        foreach (var asset in new[] { "d3-array.min.js", "d3-geo.min.js", "d3-array-LICENSE.txt", "d3-geo-LICENSE.txt",
            "atlas.js", "instrument.js", "resource.css", "pendulum.js", "quadrat.js", "cylinder.js",
            "bench.js", "apparatus.js", "practicals.js", "glassware.js" })
            Assert(File.Exists(Path.Combine(folder, asset)), $"missing bundled atlas or instrument asset {asset}");
        using var atlas = JsonDocument.Parse(File.ReadAllBytes(Path.Combine(folder, "world-data.json")));
        var world = atlas.RootElement;
        var countries = world.GetProperty("countries");
        Assert(countries.GetArrayLength() > 190 && world.GetProperty("disputes").GetArrayLength() > 0);
        var labels = countries.EnumerateArray().Select(item => item.GetProperty("properties").GetProperty("name").GetString())
            .ToHashSet();
        Assert(labels.Contains("Dominica") && labels.Contains("Bolivia") && labels.Contains("Türkiye") && labels.Contains("Naoero"));
        resources.Dispose();
        Assert(!Directory.Exists(folder), "bundled resources should be removed when the workspace closes");
    }

    private static void TeachingResourceBrowser(Application app, TeacherWindow teacher, string[] args)
    {
        var subjects = Find<ComboBox>(teacher, "SubjectChoice");
        var tools = Find<ComboBox>(teacher, "SubjectTools");
        var subjectChanges = 0;
        SourceWindow? source = null;

        WebView2CompositionControl Open(BoardSubject subject, int index, string title)
        {
            if (!Equals(subjects.SelectedItem, subject))
            {
                subjects.SelectedItem = subject;
                subjectChanges++;
            }
            tools.SelectedIndex = index;
            teacher.Dispatcher.BeginInvoke(() => Click(teacher, "UseSubjectToolButton"));
            Pump();
            source = app.Windows.OfType<SourceWindow>().Single();
            var slot = Find<Grid>(source, "BrowserSlot");
            var publish = Find<CheckBox>(source, "Publish");
            WaitFor(() => publish.IsEnabled && slot.Children.OfType<WebView2CompositionControl>().SingleOrDefault()
                ?.CoreWebView2?.DocumentTitle == title, () => $"could not open {title}. {Find<TextBlock>(source, "Hint").Text}");
            WaitFor(() => source.PublishedFrame(false) is not null, () => $"missing shared resource {title}");
            return slot.Children.OfType<WebView2CompositionControl>().Single();
        }

        static void CheckPage(WebView2CompositionControl browser, string javascript, string failure)
        {
            var execution = browser.CoreWebView2.ExecuteScriptAsync(javascript);
            WaitFor(() => execution.IsCompleted, () => failure);
            var result = execution.GetAwaiter().GetResult();
            Assert(result == "true", $"{failure} ({result})");
        }

        try
        {
            var map = Open(BoardSubject.Geography, 0, "World atlas");
            var content = Find<Grid>(source!, "SourceContent");
            var settings = Find<ZoomOptions>(source!, "SourceZoomOptions");
            settings.Speed.SelectedIndex = 0;
            settings.Follow.IsChecked = true;
            Pump();
            var boardSettings = Find<ZoomOptions>(teacher, "BoardZoomOptions");
            Assert(boardSettings.Follow.IsChecked == true && boardSettings.Duration == 1050);
            settings.Follow.IsChecked = false;
            settings.Speed.SelectedIndex = 1;
            var share = Find<CheckBox>(source!, "Publish");
            share.IsChecked = false;
            share.RaiseEvent(new RoutedEventArgs(System.Windows.Controls.Primitives.ButtonBase.ClickEvent));
            Click(source!, "SourcePlus");
            WaitFor(() => content.RenderTransform.Value.M11 == 1.3, () => "resource zoom did not finish");
            Assert(source!.PublishedFrame(false) is null, "zoom published an unapproved resource");
            Click(source, "SourceFit");
            WaitFor(() => content.RenderTransform.Value.IsIdentity, () => "source fit did not finish");
            Task<string>? atlasReady = null;
            WaitFor(() =>
            {
                atlasReady ??= map.CoreWebView2.ExecuteScriptAsync("document.querySelectorAll('#places option').length > 1000");
                if (!atlasReady.IsCompleted)
                    return false;
                if (atlasReady.GetAwaiter().GetResult() == "true")
                    return true;
                atlasReady = null;
                return false;
            }, () => "the offline atlas did not finish loading");
            CheckPage(map, """
                (() => {
                    document.querySelector('#place').value = 'Nauru';
                    document.querySelector('#find').requestSubmit();
                    const map = document.querySelector('#map');
                    return location.hash === '#map' && document.querySelector('#status').textContent === 'Naoero' &&
                        map.width > 100 && document.querySelectorAll('#places option').length > 1000;
                })()
                """, "the world map did not render or resolve the current name Naoero");
            var globe = Open(BoardSubject.Geography, 1, "World atlas");
            CheckPage(globe, """
                location.hash === '#globe' && document.querySelector('#globe').getAttribute('aria-pressed') === 'true' &&
                    document.querySelector('#title').textContent === 'World globe'
                """, "the globe did not open in orthographic mode");

            var bench = Open(BoardSubject.IntegratedScience, 0, "CSEC practical bench");
            Click(source, "SourcePlus");
            WaitFor(() => source.PublishedFrame(false)?.View?.Scale == 1.3, () => "bench framing missing on Program");
            var overview = Find<ZoomOverview>(source, "SourceOverview");
            Assert(overview.IsVisible && overview.ActualWidth > 0);
            var capture = Array.IndexOf(args, "--capture-layouts");
            if (capture >= 0 && capture + 1 < args.Length)
                SaveView(source, Path.Combine(args[capture + 1], "zoom-bench.png"));
            Click(source, "SourceFit");
            WaitFor(() => !overview.IsVisible, () => "bench overview remained visible at fit");
            CheckPage(bench, "triggers.get(stock).click(); picker.open", "the apparatus menu did not open");
            var until = DateTime.UtcNow.AddSeconds(1);
            WaitFor(() => DateTime.UtcNow >= until, () => "waiting for teaching preview frames");
            CheckPage(bench, "picker.open && (picker.close(), true)", "a preview update dismissed the apparatus menu");
            CheckPage(bench, """
                (() => {
                    if (subject.value !== 'integrated' || lab.options.length < 40) return [location.hash, subject.value, lab.options.length];
                    for (const row of Object.values(practicals).flat())
                        if (!row[2].split(' ').every(entry => apparatus[entry.split('/')[0]])) return false;
                    for (const key of Object.keys(apparatus)) {
                        const specimen = add(key, 460, 225);
                        if (!specimen.querySelector('.wire')?.childElementCount) return 'missing 3D view: ' + key;
                        if (/NaN|Infinity/.test(specimen.outerHTML)) return 'invalid geometry: ' + key;
                        if (key === 'Beaker' && specimen.querySelectorAll('polyline').length < 20) return 'missing graduations';
                        specimen.remove();
                    }
                    const precipitate = mixtureReading({kind:'solid', amounts:[10,10,0]});
                    if (!precipitate.includes('100.1 mg') || !precipitate.includes('White precipitate')) return precipitate;
                    stock.value = 'Beaker';
                    const count = document.querySelectorAll('.item').length;
                    byId('add').click(); byId('tilt').click();
                    for (const groups of Object.values(equipmentGroups))
                        for (const [, kit] of groups)
                            if (!kit.split(' ').every(entry => apparatus[entry.split('/')[0]])) return 'missing equipment';
                    byId('pour').click(); byId('reagent').value = '1'; byId('pour').click();
                    if (!byId('chemicalReading').textContent.includes('pH 7.00')) return 'neutralisation';
                    byId('connection').value = 'Parallel'; circuitReading();
                    if (!byId('electricReading').textContent.includes('90.00 mA')) return 'parallel circuit';
                    triggers.get(stock).click(); filter.value = 'manometer'; renderChoices();
                    if (!picker.open || list.children.length !== 1) return 'equipment chooser';
                    list.firstElementChild.click();
                    if (picker.open || stock.value !== 'Manometer') return 'equipment choice';
                    if (!selected?.querySelector('.wire') || selected.dataset.elevation !== '35') return selected?.outerHTML || 'no selection';
                    byId('rotate').click(); byId('larger').click();
                    if (selected.dataset.angle !== '15' || selected.dataset.size !== '1.25') return false;
                    byId('remove').click();
                    return document.querySelectorAll('.item').length === count;
                })()
                """, "the practical bench failed to load or manipulate its apparatus");

            var pendulum = Open(BoardSubject.Physics, 0, "Simple pendulum");
            CheckPage(pendulum, """
                (() => {
                    const start = document.querySelector('#start');
                    start.click();
                    for (let time = 0; time < 3200; time += 40) tick(time);
                    start.click();
                    const measured = parseFloat(document.querySelector('#period').textContent);
                    const predicted = parseFloat(document.querySelector('#prediction').textContent);
                    return Math.abs(predicted - 2.006) < .005 && measured > predicted && measured < 2.025;
                })()
                """, "the pendulum period did not match the model");

            var quadrat = Open(BoardSubject.Biology, 0, "Quadrat sampling");
            CheckPage(quadrat, """
                (() => {
                    document.querySelector('#random').click();
                    document.querySelector('#record').click();
                    document.querySelector('#record').click();
                    return document.querySelector('#samples').textContent === '2' &&
                        document.querySelector('#density').textContent.endsWith('plants/m²');
                })()
                """, "the quadrat did not record both samples");

            var cylinder = Open(BoardSubject.Chemistry, 0, "Measuring cylinder");
            CheckPage(cylinder, """
                (() => {
                    document.querySelector('#reveal').click();
                    return document.querySelector('#volume').textContent === '53 mL';
                })()
                """, "the measuring cylinder did not reveal its correct reading");
        }
        finally
        {
            source?.Close();
            for (var i = 0; i < subjectChanges; i++)
                Click(teacher, "UndoButton");
        }
    }
}
