# Add to ~/.bashrc or ~/.zshrc to check for rule drift on shell startup.
# Set ZKIT_HOME to your zkit checkout, or keep the checkout at ~/zkit.
zkit_sync="${ZKIT_HOME:-$HOME/zkit}/scripts/unix/sync.sh"
if [ -f "$zkit_sync" ] &&
   ! bash "$zkit_sync" --check >/dev/null 2>&1; then
    printf '%s\n' "zkit rules are out of sync. Run: bash $zkit_sync" >&2
fi
unset zkit_sync
