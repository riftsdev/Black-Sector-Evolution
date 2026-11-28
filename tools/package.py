"""Empacota a versão editável com o HTML e todos os recursos locais."""
import os
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
ROOT=Path(__file__).resolve().parents[1]
destination=Path(os.environ.get('BS_ZIP',str(ROOT/'BLACK-SECTOR-EVOLUTION.zip')))
with ZipFile(destination,'w',ZIP_DEFLATED,compresslevel=6) as archive:
    for path in sorted(ROOT.rglob('*')):
        rel=path.relative_to(ROOT)
        if path.is_file() and not any(p.startswith('.') or p=='__pycache__' for p in rel.parts) and path.suffix not in ('.zip','.pyc'):
            archive.write(path,'BLACK-SECTOR-EVOLUTION/'+rel.as_posix())
