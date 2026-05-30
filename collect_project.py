import os
import sys

# Ensure UTF-8 output on Windows console to prevent UnicodeEncodeError
if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

SCRIPT_NAME = os.path.basename(os.path.abspath(__file__))
DEBUG_MODE = True

# 1. Configuration
TREE_EXTENSIONS = {
    '.rs', '.slint', '.toml', '.json', '.bat', '.sh', '.yml', '.yaml', 
    '.ps1', '.vue', '.ts', '.tsx', '.js', '.jsx', '.html', '.css', '.scss', '.mjs',
    '.go', '.mod', '.sum', '.md'
}

EXACT_FILES = {
    '.env', 'Dockerfile', 'Makefile', 
    '.gitattributes', '.prettierrc', 'package.json', 
    'tsconfig.json', 'tauri.conf.json', 'wails.json'
}

IGNORE_FOLDERS = {
    'target', 'bin', 'obj', '.git', '.vs', '.idea', '.vscode', '.tauri',
    '.github', '.claude', '__pycache__', 'node_modules', 'Test files', 
    'Test images', 'dist', 'incremental', 'fingerprint', 'build', 'deps', 
    'pkg', 'venv', 'env', 'workers', 'publish', 'release', 'debug', 
    'Recovered_Project'
}

IGNORE_EXTENSIONS = {
    '.png', '.ico', '.icns', '.jpg', '.jpeg', '.gif', '.bmp', '.woff', '.woff2', '.ttf', '.eot', 
    '.exe', '.pdb', '.d', '.log', '.lock', '.svg', '.tsbuildinfo', '.md5'
}

BLOCK_FILES = {'pnpm-lock.yaml', 'Cargo.lock', 'yarn.lock', 'package-lock.json'}

INCLUDED_FILES_LOG = []
EXCLUDED_FILES_LOG = []

def should_include_file(filename, root, startpath):
    """Unified filtering logic used by BOTH the Tree Generator and the Content Reader."""
    if filename == SCRIPT_NAME:
        return False, "Self-exclusion"
    
    if filename in BLOCK_FILES:
        return False, "Explicitly Blocked (Lock/Generated File)"
    
    if filename.endswith('.d.ts'):
        return False, "Auto-generated Type Definition"

    ext = os.path.splitext(filename)[1].lower()
    rel_path = os.path.relpath(os.path.join(root, filename), startpath).replace('\\', '/')

    # IGNORE MULTI-LANGUAGE BLOAT (Keep English & Chinese for AI context)
    if 'locales/' in rel_path and ext == '.json' and 'en' not in filename and 'zh' not in filename:
        return False, "Ignored Translation File (Space Saver)"
    if '_locales/' in rel_path and ext == '.json' and '/en/' not in rel_path and '/zh' not in rel_path:
        return False, "Ignored Translation File (Space Saver)"

    if filename in EXACT_FILES:
        return True, "Exact match (Config)"
    
    if ext in IGNORE_EXTENSIONS:
        return False, f"Ignored Extension ({ext})"
    
    if ext in TREE_EXTENSIONS:
        return True, "Codebase Extension"
        
    if filename.startswith('.') and filename not in EXACT_FILES:
        return False, "Hidden File (Not in exact list)"
        
    return False, "Unrecognized file type"


def generate_tree(startpath):
    def build_clean_tree(path):
        name = os.path.basename(path)
        if not name and path.endswith(os.sep):
            name = os.path.basename(path.rstrip(os.sep))
        if not name:
            name = path
            
        try:
            entries = os.listdir(path)
        except PermissionError:
            return None
            
        files = []
        subdirs = {}
        
        for entry in entries:
            full_path = os.path.join(path, entry)
            if os.path.isdir(full_path):
                if entry in IGNORE_FOLDERS:
                    if DEBUG_MODE: EXCLUDED_FILES_LOG.append(f"[DIR]  {os.path.relpath(full_path, startpath)} (Ignored Folder)")
                    continue
                subdir_tree = build_clean_tree(full_path)
                if subdir_tree:
                    subdirs[entry] = subdir_tree
            else:
                include, reason = should_include_file(entry, path, startpath)
                if include:
                    files.append(entry)
                    if DEBUG_MODE: INCLUDED_FILES_LOG.append(f"[FILE] {os.path.relpath(full_path, startpath)} ({reason})")
                else:
                    if DEBUG_MODE: EXCLUDED_FILES_LOG.append(f"[FILE] {os.path.relpath(full_path, startpath)} ({reason})")
                    
        if not files and not subdirs:
            return None
            
        return {
            'name': name,
            'files': files,
            'dirs': subdirs
        }
        
    def render_tree(tree_dict, level=0):
        indent = ' ' * 4 * level
        name = tree_dict['name']
        res = f"{indent}📂 {name}/\n"
        subindent = ' ' * 4 * (level + 1)
        for sub_name in sorted(tree_dict['dirs'].keys()):
            res += render_tree(tree_dict['dirs'][sub_name], level + 1)
        for f in sorted(tree_dict['files']):
            res += f"{subindent}📄 {f}\n"
        return res

    tree_str = "=================================================================\n"
    tree_str += f"DIRECTORY TREE FOR: {os.path.basename(os.path.abspath(startpath))}\n"
    tree_str += "=================================================================\n\n"
    
    tree_data = build_clean_tree(startpath)
    if tree_data:
        tree_str += render_tree(tree_data, level=0)
        
    return tree_str + "\n\n"


def get_file_contents(startpath):
    content_str = "=================================================================\n"
    content_str += "FILE CONTENTS\n"
    content_str += "=================================================================\n\n"
    
    captured_count = 0
    skipped_count = 0

    for root, dirs, files in os.walk(startpath):
        dirs[:] = [d for d in dirs if d not in IGNORE_FOLDERS]
        
        for f in files:
            # FIX: Ensure we use the exact same unified logic here!
            include, _ = should_include_file(f, root, startpath)
            if not include:
                continue

            filepath = os.path.join(root, f)
            rel_path = os.path.relpath(filepath, startpath)
            
            print(f"📄 Capturing: {rel_path}")
            content_str += f"\n----- FILE: {rel_path} -----\n"
            
            encodings_to_try = ['utf-8', 'utf-8-sig', 'utf-16', 'windows-1252']
            file_read = False
            
            for enc in encodings_to_try:
                try:
                    with open(filepath, 'r', encoding=enc) as file:
                        content = file.read().replace('\0', '')
                        content_str += content + "\n"
                        file_read = True
                        captured_count += 1
                        break
                except (UnicodeDecodeError, PermissionError):
                    continue
            
            if not file_read:
                print(f"❌ ERROR (Read Failed): {rel_path}")
                content_str += f"[Error: Could not decode or access file contents.]\n"
                    
    print(f"\n📊 Summary: Captured {captured_count} files, Skipped {skipped_count} large files.")
    print(f"📏 Total Size: {len(content_str) // 1024} KB")
    return content_str


def copy_to_clipboard_windows(text):
    import ctypes
    from ctypes import wintypes
    user32, kernel32 = ctypes.windll.user32, ctypes.windll.kernel32
    user32.OpenClipboard.argtypes, user32.OpenClipboard.restype = [wintypes.HWND], wintypes.BOOL
    user32.CloseClipboard.argtypes, user32.CloseClipboard.restype = [], wintypes.BOOL
    user32.EmptyClipboard.argtypes, user32.EmptyClipboard.restype = [], wintypes.BOOL
    user32.SetClipboardData.argtypes, user32.SetClipboardData.restype = [wintypes.UINT, wintypes.HANDLE], wintypes.HANDLE
    kernel32.GlobalAlloc.argtypes, kernel32.GlobalAlloc.restype = [wintypes.UINT, ctypes.c_size_t], wintypes.HANDLE
    kernel32.GlobalLock.argtypes, kernel32.GlobalLock.restype = [wintypes.HANDLE], ctypes.c_void_p
    kernel32.GlobalUnlock.argtypes, kernel32.GlobalUnlock.restype = [wintypes.HANDLE], wintypes.BOOL
    
    CF_UNICODETEXT, GMEM_MOVEABLE = 13, 0x0002
    success = False
    try:
        if user32.OpenClipboard(None):
            try:
                user32.EmptyClipboard()
                utf16_bytes = (text + '\0').encode('utf-16-le')
                h_global = kernel32.GlobalAlloc(GMEM_MOVEABLE, len(utf16_bytes))
                if h_global:
                    p_mem = kernel32.GlobalLock(h_global)
                    if p_mem:
                        ctypes.memmove(p_mem, utf16_bytes, len(utf16_bytes))
                        kernel32.GlobalUnlock(h_global)
                        if user32.SetClipboardData(CF_UNICODETEXT, h_global):
                            success = True
            finally:
                user32.CloseClipboard()
        if success:
            print("✅ SUCCESS! Project copied to clipboard.")
        else:
            raise RuntimeError("Windows API failed.")
    except Exception as e:
        print(f"❌ Clipboard failed: {e}")
        with open("Project_Context.txt", "w", encoding="utf-8") as f:
            f.write(text)
        print("📁 Output saved to Project_Context.txt instead.")

if __name__ == "__main__":
    current_dir = os.path.dirname(os.path.abspath(__file__))
    print("🚀 Scanning project...")
    tree_output = generate_tree(current_dir)
    code_output = get_file_contents(current_dir)
    
    debug_str = ""
    if DEBUG_MODE:
        debug_str += "\n=================================================================\n"
        debug_str += "DEBUG: INCLUSION / EXCLUSION REPORT\n"
        debug_str += "=================================================================\n\n"
        debug_str += "--- INCLUDED FILES ---\n"
        debug_str += "\n".join(sorted(INCLUDED_FILES_LOG)) + "\n\n"
        debug_str += "--- EXCLUDED FILES/DIRS ---\n"
        debug_str += "\n".join(sorted(EXCLUDED_FILES_LOG)) + "\n\n"

    copy_to_clipboard_windows(tree_output + code_output + debug_str)
