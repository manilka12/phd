import os
import zipfile

IGNORE_FOLDERS = {
    'target', 'bin', 'obj', '.git', '.vs', '.idea', '.vscode', '.tauri',
    '.github', '.claude', '__pycache__', 'node_modules', 'dist', 
    'build', 'deps', 'pkg', 'venv', 'env', 'workers', 'publish', 
    'release', 'debug', 'wailsjs', 'vendor'
}

IGNORE_EXTENSIONS = {
    '.exe', '.pdb', '.log', '.tsbuildinfo', '.md5', '.dll', '.so', '.dylib', '.class', '.o', '.pyc'
}

IGNORE_FILES = {
    'zip_codebase.py',
    'clean-cache.ps1',
    'collect_project.py'
}

def main():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    parent_dir = os.path.dirname(current_dir)
    zip_path = os.path.join(parent_dir, "codebase.zip")
    
    if os.path.exists(zip_path):
        print(f"Deleting existing file: {zip_path}")
        try:
            os.remove(zip_path)
        except Exception as e:
            print(f"Error deleting existing zip: {e}")
            return
        
    print(f"Creating {zip_path}...")
    
    added_files = 0
    try:
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, dirs, files in os.walk(current_dir):
                # Filter out ignored directories
                dirs[:] = [d for d in dirs if d not in IGNORE_FOLDERS]
                
                for file in files:
                    # Skip explicitly ignored files
                    if file in IGNORE_FILES:
                        continue
                        
                    ext = os.path.splitext(file)[1].lower()
                    
                    if ext != '.md' and ext in IGNORE_EXTENSIONS:
                        continue
                    
                    file_path = os.path.join(root, file)
                    rel_path = os.path.relpath(file_path, current_dir)
                    
                    zipf.write(file_path, arcname=rel_path)
                    added_files += 1
                    
        print(f"Successfully zipped {added_files} files into {zip_path}")
    except Exception as e:
        print(f"Error creating zip file: {e}")

if __name__ == "__main__":
    main()
