# Add to ~/.bashrc or ~/.zshrc to check for rule drift on shell startup.
if [ -f "$HOME/.ai/scripts/unix/sync.sh" ] &&
   ! bash "$HOME/.ai/scripts/unix/sync.sh" --check >/dev/null 2>&1; then
    printf '%s\n' '~/.ai rules are out of sync. Run: bash ~/.ai/scripts/unix/sync.sh' >&2
fi
