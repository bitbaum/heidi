# sheets kit

Reads a list someone downloaded, CSV or Excel (.xlsx), into rows of text.
CSV in UTF-8 or Windows-1252, with `;`, `,` or tab; XLSX with shared and
inline strings, every sheet, blank cells kept in their column. No
dependency: node's zlib for the zip, a small reader for the XML. 5 MB cap.
