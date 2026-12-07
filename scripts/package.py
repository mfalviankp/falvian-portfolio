from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json, shutil, re, base64
root=Path(__file__).resolve().parents[1]
output=root.parents[1]/'outputs'
output.mkdir(exist_ok=True)
archive=output/'Falvian_Portfolio_Web_Vercel.zip'
html=(root/'public/index.html').read_text(encoding='utf-8')
styles=(root/'public/styles.css').read_text(encoding='utf-8')
scripts='\n'.join((root/'public'/n).read_text(encoding='utf-8') for n in ['content.js','identity.js','pdf.js','app.js'])
html=re.sub(r'<link rel="stylesheet" href="[^"]+">','',html)
html=re.sub(r'<script src="[^"]+" defer></script>','',html)
html=html.replace('</head>','<style>'+styles+'</style></head>')
html=html.replace('</body>','<script>'+scripts+'</script></body>')
icon=base64.b64encode((root/'public/favicon.svg').read_bytes()).decode()
html=html.replace('href="favicon.svg"','href="data:image/svg+xml;base64,'+icon+'"')
standalone=output/'OPEN_PORTFOLIO.html'
standalone.write_text(html,encoding='utf-8')
# Keep the previously delivered local entry point up to date.
(output/'BUKA_PORTOFOLIO.html').write_text(html,encoding='utf-8')
include=['package.json','package-lock.json','vercel.json','README.md','.gitignore']
with ZipFile(archive,'w',ZIP_DEFLATED) as z:
    z.write(standalone,'OPEN_PORTFOLIO.html')
    for name in include:
        path=root/name
        if path.exists():z.write(path,path.name)
    for folder in ['public','scripts']:
        for path in (root/folder).rglob('*'):
            if path.is_file() and path.suffix not in ['.ps1']:
                z.write(path,str(path.relative_to(root)))
    for format in ['summary','complete']:
        path=root/'qa'/f'Portfolio_Falvian_Kemal_EN_{format}.pdf'
        z.write(path,'sample-pdf/'+path.name)
with ZipFile(archive) as z:assert z.testzip() is None
print(json.dumps({'archive':str(archive),'bytes':archive.stat().st_size}))
