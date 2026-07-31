// components/RichTextEditor.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon,
  Code,
  Youtube,
  Highlighter,
  Code2,
  Palette,
  Undo,
  Redo,
  List,
  ListOrdered,
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder }) => {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const dialogsRef = useRef<HTMLDivElement | null>(null); // NEW: refs for sticky dialogs

  const [isSourceMode, setIsSourceMode] = useState(false);

  // Color menus
  const [showForeColor, setShowForeColor] = useState(false);
  const [showHiliteColor, setShowHiliteColor] = useState(false);

  // Selection preservation
  const savedSelection = useRef<Range | null>(null);

  // Modal state for link/image/video/code
  const [linkModal, setLinkModal] = useState<{ open: boolean; top: number; left: number; url: string }>({
    open: false,
    top: 0,
    left: 0,
    url: 'https://',
  });
  const [imageModal, setImageModal] = useState<{ open: boolean; top: number; left: number; url: string }>({
    open: false,
    top: 0,
    left: 0,
    url: 'https://',
  });
  const [videoModal, setVideoModal] = useState<{ open: boolean; top: number; left: number; url: string }>({
    open: false,
    top: 0,
    left: 0,
    url: '',
  });
  const [codeModal, setCodeModal] = useState<{ open: boolean; top: number; left: number; lang: string; code: string }>({
    open: false,
    top: 0,
    left: 0,
    lang: 'javascript',
    code: '',
  });

  // Lightweight history stack for undo/redo
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const lastPushTimeRef = useRef<number>(0);
  const HISTORY_LIMIT = 200;

  // Sync incoming value into editor only when not focused
  useEffect(() => {
    if (contentRef.current && value !== contentRef.current.innerHTML) {
      if (document.activeElement !== contentRef.current) {
        contentRef.current.innerHTML = value;
        // initialize history if not yet
        if (historyIndexRef.current === -1) {
          initHistory(value);
        }
      }
    }
  }, [value]);

  // Initialize history
  const initHistory = (startHtml: string) => {
    historyRef.current = [startHtml];
    historyIndexRef.current = 0;
  };

  // Push current content into history (de-duplicated and rate-limited)
  const pushHistory = (html: string, force = false) => {
    const now = Date.now();
    if (!force && now - lastPushTimeRef.current < 450) return; // rate-limit pushes for typing
    lastPushTimeRef.current = now;

    const history = historyRef.current;
    let idx = historyIndexRef.current;

    if (idx >= 0 && history[idx] === html) return;

    // drop future entries if any
    if (idx < history.length - 1) {
      history.splice(idx + 1);
    }

    history.push(html);
    if (history.length > HISTORY_LIMIT) {
      history.shift();
    } else {
      historyIndexRef.current = history.length - 1;
    }
  };

  // Undo / Redo via history
  const doUndo = () => {
    const history = historyRef.current;
    let idx = historyIndexRef.current;
    if (idx > 0) {
      idx -= 1;
      historyIndexRef.current = idx;
      applyHistoryEntry(history[idx]);
    } else {
      // fallback to browser if no history in stack
      document.execCommand('undo', false);
      handleInput(); // sync
    }
  };

  const doRedo = () => {
    const history = historyRef.current;
    let idx = historyIndexRef.current;
    if (idx < history.length - 1) {
      idx += 1;
      historyIndexRef.current = idx;
      applyHistoryEntry(history[idx]);
    } else {
      document.execCommand('redo', false);
      handleInput();
    }
  };

  const applyHistoryEntry = (html: string) => {
    if (!contentRef.current) return;
    contentRef.current.innerHTML = html;
    // set caret at end of editor content
    try {
      const range = document.createRange();
      range.selectNodeContents(contentRef.current);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    } catch {
      /* ignore */
    }
    onChange(html);
    saveSelection();
  };

  // update parent (on typing / execCommand)
  const handleInput = () => {
    if (contentRef.current) {
      const html = contentRef.current.innerHTML;
      if (html !== value) {
        onChange(html);
      }
      // push into history while typing (rate-limited)
      pushHistory(html);
      saveSelection();
    }
  };

  // Save and restore selection
  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (contentRef.current && contentRef.current.contains(range.commonAncestorContainer)) {
        savedSelection.current = range.cloneRange();
      }
    }
  };

  const restoreSelection = () => {
    if (savedSelection.current) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(savedSelection.current);
      }
    }
  };

  // Helper: get selection bounding rect relative to editor for modal positioning
  const getSelectionRect = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      return rect;
    }
    return null;
  };

  // Central exec wrapper (wraps document.execCommand for formatting)
  const exec = (command: string, val?: string) => {
    if (!contentRef.current || isSourceMode) return;
    // Save current state before mutating so undo can go back
    pushHistory(contentRef.current.innerHTML, true);

    // Focus & restore selection before executing
    if (document.activeElement !== contentRef.current) {
      contentRef.current.focus();
      if (savedSelection.current) restoreSelection();
    }

    document.execCommand(command, false, val);
    // after command, sync and push new state
    const newHtml = contentRef.current.innerHTML;
    onChange(newHtml);
    pushHistory(newHtml, true);
    saveSelection();
  };

  // Keyboard handlers: Ctrl+Z / Ctrl+Y (also Cmd on mac)
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        doUndo();
      } else if (e.key.toLowerCase() === 'y') {
        e.preventDefault();
        doRedo();
      }
    };

    el.addEventListener('keydown', onKeyDown);
    return () => el.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSourceMode]);

  // Helpers to extract HTML from selection (preserve formatting)
  const getSelectionHtml = (): string => {
    const range = savedSelection.current ?? (window.getSelection()?.rangeCount ? window.getSelection()!.getRangeAt(0) : null);
    if (!range) return '';
    const container = document.createElement('div');
    container.appendChild(range.cloneContents());
    return container.innerHTML;
  };

  // Create link: open positioned small modal above selection
  const openLinkModal = () => {
    saveSelection();
    const rect = getSelectionRect();
    let top = 0,
      left = 0;
    if (rect && contentRef.current) {
      const editorRect = contentRef.current.getBoundingClientRect();
      top = rect.top - editorRect.top - 44; // above selection
      left = rect.left - editorRect.left;
    }
    setLinkModal({ open: true, top: Math.max(top, 0), left: Math.max(left, 0), url: 'https://' });
    setShowForeColor(false);
    setShowHiliteColor(false);
  };

  const applyLink = () => {
    if (!contentRef.current) return;
    const url = linkModal.url?.trim();
    if (!url) {
      setLinkModal({ ...linkModal, open: false });
      return;
    }
    // Restore the selection inside the editor
    restoreSelection();

    // Prefer the saved HTML selection (preserves formatting)
    const savedHtml = getSelectionHtml();
    let anchorInner: string;

    if (savedHtml && savedHtml.trim() !== '') {
      anchorInner = savedHtml;
    } else {
      const textSel = window.getSelection()?.toString() || url;
      anchorInner = escapeHtml(textSel);
    }
    // Make the link bold, underlined and blue via inline CSS
    const anchorHtml = `<a href="${escapeHtml(
      url
    )}" target="_blank" rel="noopener noreferrer" style="color:#2563eb;text-decoration:underline;font-weight:bold;">${anchorInner}</a>`;

    // Push current and apply
    pushHistory(contentRef.current.innerHTML, true);
    exec('insertHTML', anchorHtml);
    setLinkModal({ ...linkModal, open: false });
  };

  // Insert image via dialog
  const openImageModal = () => {
    saveSelection();
    const rect = getSelectionRect();
    let top = 0,
      left = 0;
    if (rect && contentRef.current) {
      const editorRect = contentRef.current.getBoundingClientRect();
      top = rect.top - editorRect.top - 44;
      left = rect.left - editorRect.left;
    }
    setImageModal({ open: true, top: Math.max(top, 0), left: Math.max(left, 0), url: 'https://' });
  };

  const applyImage = () => {
    const url = imageModal.url?.trim();
    if (!url) {
      setImageModal({ ...imageModal, open: false });
      return;
    }
    restoreSelection();
    const imgHtml = `<p><img src="${escapeHtml(url)}" alt="" style="max-width:100%;height:auto;display:block;margin:8px 0;" /></p><p><br></p>`;
    pushHistory(contentRef.current?.innerHTML ?? '', true);
    exec('insertHTML', imgHtml);
    setImageModal({ ...imageModal, open: false });
  };

  // YouTube embed
  const openVideoModal = () => {
    saveSelection();
    const rect = getSelectionRect();
    let top = 0,
      left = 0;
    if (rect && contentRef.current) {
      const editorRect = contentRef.current.getBoundingClientRect();
      top = rect.top - editorRect.top - 44;
      left = rect.left - editorRect.left;
    }
    setVideoModal({ open: true, top: Math.max(top, 0), left: Math.max(left, 0), url: '' });
  };

  const applyVideo = () => {
    const url = videoModal.url?.trim();
    if (!url) {
      setVideoModal({ ...videoModal, open: false });
      return;
    }
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    const id = match && match[2].length === 11 ? match[2] : null;
    if (!id) {
      alert('Invalid YouTube URL');
      return;
    }
    restoreSelection();
    const embedHtml = `<div class="video-embed my-4 relative w-full aspect-video"><iframe src="https://www.youtube.com/embed/${id}" class="absolute inset-0 w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div><p><br></p>`;
    pushHistory(contentRef.current?.innerHTML ?? '', true);
    exec('insertHTML', embedHtml);
    setVideoModal({ ...videoModal, open: false });
  };

  // Code block modal
  const openCodeModal = () => {
    saveSelection();
    const rect = getSelectionRect();
    let top = 0,
      left = 0;
    if (rect && contentRef.current) {
      const editorRect = contentRef.current.getBoundingClientRect();
      top = rect.top - editorRect.top - 44;
      left = rect.left - editorRect.left;
    }
    const selHtml = getSelectionHtml();
    setCodeModal({ open: true, top: Math.max(top, 0), left: Math.max(left, 0), lang: 'javascript', code: selHtml ? stripHtml(selHtml) : '' });
  };

  const applyCode = () => {
    const lang = codeModal.lang || 'text';
    const code = codeModal.code || '';

    if (!code) {
      setCodeModal({ ...codeModal, open: false });
      return;
    }

    restoreSelection();
    const escapedCode = escapeHtml(code);

    // Inline CSS + language label + monospace font
    const html = `<div style="background-color:#020617;color:#e5e7eb;border-radius:6px;margin:8px 0;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation Mono','Courier New',monospace;font-size:13px;overflow-x:auto;">
  <div style="padding:4px 8px;border-bottom:1px solid #1f2937;opacity:0.85;text-transform:uppercase;font-size:11px;letter-spacing:0.06em;">
    ${escapeHtml(lang)}
  </div>
  <pre style="margin:0;padding:8px 10px;white-space:pre;overflow:auto;">
<code class="language-${escapeHtml(lang)}">${escapedCode}</code>
  </pre>
</div>
<p><br></p>`;

    pushHistory(contentRef.current?.innerHTML ?? '', true);
    exec('insertHTML', html);
    setCodeModal({ ...codeModal, open: false });
  };

  // Apply fore/hilite color (improve smoothness by restoring selection)
  const toggleColorMenu = (type: 'fore' | 'hilite') => {
    if (type === 'fore') {
      setShowForeColor(!showForeColor);
      setShowHiliteColor(false);
    } else {
      setShowHiliteColor(!showHiliteColor);
      setShowForeColor(false);
    }
  };

  const applyColor = (type: 'fore' | 'hilite', color: string) => {
    restoreSelection();
    pushHistory(contentRef.current?.innerHTML ?? '', true);
    exec(type === 'fore' ? 'foreColor' : 'hiliteColor', color);
    setShowForeColor(false);
    setShowHiliteColor(false);
  };

  // Add code for Normal block (N, font 12)
  const applyNormalBlock = () => {
    saveSelection();
    restoreSelection();
    const html = getSelectionHtml() || window.getSelection()?.toString() || '';
    const wrapped = `<p style="font-size:12px;margin:0">${html}</p><p><br></p>`;
    pushHistory(contentRef.current?.innerHTML ?? '', true);
    exec('insertHTML', wrapped);
  };

  // Heading buttons remain as formatBlock
  const applyHeading = (tag: '<h1>' | '<h2>' | '<h3>') => {
    pushHistory(contentRef.current?.innerHTML ?? '', true);
    exec('formatBlock', tag);
  };

  // Lists
  const toggleBulleted = () => {
    pushHistory(contentRef.current?.innerHTML ?? '', true);
    exec('insertUnorderedList');
  };
  const toggleNumbered = () => {
    pushHistory(contentRef.current?.innerHTML ?? '', true);
    exec('insertOrderedList');
  };

  // Utility escapes
  function escapeHtml(s: string) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function stripHtml(s: string) {
    const div = document.createElement('div');
    div.innerHTML = s;
    return div.textContent ?? div.innerText ?? '';
  }

  // Toolbar button component
  const ToolbarButton = ({ onClick, icon: Icon, active = false, title }: any) => (
    <button
      type="button"
      onMouseDown={(e) => {
        // prevent focus loss and save selection
        e.preventDefault();
        saveSelection();
      }}
      onClick={onClick}
      className={`p-1.5 rounded hover:bg-slate-200 transition-colors ${active ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600'}`}
      title={title}
    >
      <Icon className="w-4 h-4" />
    </button>
  );

  // Clicking outside modals should close them; but clicking inside dialogsRef should NOT
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (contentRef.current && contentRef.current.contains(target)) return;
      if (toolbarRef.current && toolbarRef.current.contains(target)) return;
      if (dialogsRef.current && dialogsRef.current.contains(target)) return; // NEW: allow clicks inside dialogs
      setShowForeColor(false);
      setShowHiliteColor(false);
      setLinkModal((s) => ({ ...s, open: false }));
      setImageModal((s) => ({ ...s, open: false }));
      setVideoModal((s) => ({ ...s, open: false }));
      setCodeModal((s) => ({ ...s, open: false }));
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // On mount, seed history
  useEffect(() => {
    if (historyIndexRef.current === -1) {
      const initial = contentRef.current?.innerHTML ?? value ?? '<p><br></p>';
      initHistory(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col w-full shadow-sm relative">
      {/* Toolbar */}
      <div
        ref={toolbarRef}
        className="flex flex-wrap items-center gap-1 p-2 border-b border-slate-100 bg-slate-50 relative z-20"
        onMouseDown={(e) => {
          // prevent focus loss if clicking blank toolbar area
          if (e.target === e.currentTarget) {
            e.preventDefault();
          }
        }}
      >
        <ToolbarButton onClick={doUndo} icon={Undo} title="Undo" />
        <ToolbarButton onClick={doRedo} icon={Redo} title="Redo" />

        <div className="w-px h-4 bg-slate-300 mx-1" />

        <ToolbarButton onClick={() => exec('bold')} icon={Bold} title="Bold" />
        <ToolbarButton onClick={() => exec('italic')} icon={Italic} title="Italic" />
        <ToolbarButton onClick={() => exec('underline')} icon={Underline} title="Underline" />

        <div className="w-px h-4 bg-slate-300 mx-1" />

        <ToolbarButton onClick={applyNormalBlock} icon={() => <span className="text-xs font-bold">N</span>} title="Normal (12px)" />
        <ToolbarButton onClick={() => applyHeading('<h1>')} icon={Heading1} title="Heading 1" />
        <ToolbarButton onClick={() => applyHeading('<h2>')} icon={Heading2} title="Heading 2" />
        <ToolbarButton onClick={() => applyHeading('<h3>')} icon={Heading3} title="Heading 3" />

        <div className="w-px h-4 bg-slate-300 mx-1" />

        {/* Text Color */}
        <div className="relative">
          <ToolbarButton onClick={() => toggleColorMenu('fore')} icon={Palette} title="Text Color" active={showForeColor} />
          {showForeColor && (
            <div className="absolute top-full left-0 mt-1 bg-white text-black border border-slate-200 shadow-lg rounded p-2 flex gap-1 z-50">
              {['#000000', '#ef4444', '#22c55e', '#3b82f6', '#a855f7', '#f59e0b'].map((c) => (
                <button
                  key={c}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    saveSelection();
                    applyColor('fore', c);
                  }}
                  className="w-6 h-6 rounded-full border border-slate-200 hover:scale-110 transition-transform"
                  style={{ background: c }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Highlight Color */}
        <div className="relative">
          <ToolbarButton onClick={() => toggleColorMenu('hilite')} icon={Highlighter} title="Highlight" active={showHiliteColor} />
          {showHiliteColor && (
            <div className="absolute top-full left-0 mt-1 bg-white text-black border border-slate-200 shadow-lg rounded p-2 flex gap-1 z-50">
              {['#ffffff', '#fef3c7', '#dcfce7', '#dbeafe', '#f3e8ff', '#fee2e2'].map((c) => (
                <button
                  key={c}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    saveSelection();
                    applyColor('hilite', c);
                  }}
                  className="w-6 h-6 rounded-full border border-slate-200 hover:scale-110 transition-transform"
                  style={{ background: c }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-4 bg-slate-300 mx-1" />

        <ToolbarButton
          onClick={() => {
            openLinkModal();
          }}
          icon={LinkIcon}
          title="Link"
        />
        <ToolbarButton
          onClick={() => {
            openImageModal();
          }}
          icon={ImageIcon}
          title="Image"
        />
        <ToolbarButton
          onClick={() => {
            openVideoModal();
          }}
          icon={Youtube}
          title="Embed YouTube"
        />
        <ToolbarButton
          onClick={() => {
            openCodeModal();
          }}
          icon={Code}
          title="Code Block"
        />

        <div className="w-px h-4 bg-slate-300 mx-1" />

        <ToolbarButton onClick={toggleBulleted} icon={List} title="Bulleted List" />
        <ToolbarButton onClick={toggleNumbered} icon={ListOrdered} title="Numbered List" />

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => setIsSourceMode(!isSourceMode)}
          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-bold transition-colors ${isSourceMode ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}
          title="Toggle Source Code"
        >
          <Code2 className="w-3 h-3" /> {isSourceMode ? 'Visual' : 'Source'}
        </button>
      </div>

      {/* Editor Area */}
      {isSourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-64 p-4 font-mono text-sm text-slate-700 bg-slate-50 focus:outline-none resize-y"
          placeholder="Paste or write HTML here..."
        />
      ) : (
        <div
          ref={contentRef}
          contentEditable
          onInput={handleInput}
          onBlur={saveSelection}
          onMouseUp={saveSelection}
          onKeyUp={saveSelection}
          className="w-full min-h-[200px] p-4 focus:outline-none prose prose-sm prose-slate max-w-none [&>*:first-child]:mt-0"
          dangerouslySetInnerHTML={{ __html: value }}
          style={{ minHeight: '200px' }}
          spellCheck={false}
        />
      )}

      {/* Placeholder */}
      {placeholder && !value && !isSourceMode && (
        <div className="absolute top-12 left-0 pointer-events-none p-4 text-slate-400 text-sm italic">{placeholder}</div>
      )}

      {/* Dialog container (sticky) */}
      <div ref={dialogsRef} className="pointer-events-auto">
        {linkModal.open && (
          <div
            style={{ position: 'absolute', left: linkModal.left, top: linkModal.top, zIndex: 60 }}
            className="bg-white text-black border shadow rounded p-2 rte-dialog-box"
          >
            <div className="flex gap-1 items-center">
              <input
                autoFocus
                value={linkModal.url}
                onChange={(e) => setLinkModal({ ...linkModal, url: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyLink();
                  }
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setLinkModal({ ...linkModal, open: false });
                  }
                }}
                className="w-56 p-1 border rounded text-sm bg-white text-black"
              />
              <button onClick={applyLink} className="px-2 py-1 bg-indigo-600 text-white rounded text-sm">
                Apply
              </button>
            </div>
          </div>
        )}

        {imageModal.open && (
          <div
            style={{ position: 'absolute', left: imageModal.left, top: imageModal.top, zIndex: 60 }}
            className="bg-white text-black border shadow rounded p-2 rte-dialog-box"
          >
            <div className="flex gap-1 items-center">
              <input
                autoFocus
                value={imageModal.url}
                onChange={(e) => setImageModal({ ...imageModal, url: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') applyImage();
                  if (e.key === 'Escape') setImageModal({ ...imageModal, open: false });
                }}
                placeholder="https://example.com/image.jpg"
                className="w-56 p-1 border rounded text-sm bg-white text-black"
              />
              <button onClick={applyImage} className="px-2 py-1 bg-indigo-600 text-white rounded text-sm">
                Insert
              </button>
            </div>
          </div>
        )}

        {videoModal.open && (
          <div
            style={{ position: 'absolute', left: videoModal.left, top: videoModal.top, zIndex: 60 }}
            className="bg-white text-black border shadow rounded p-2 rte-dialog-box"
          >
            <div className="flex gap-1 items-center">
              <input
                autoFocus
                value={videoModal.url}
                onChange={(e) => setVideoModal({ ...videoModal, url: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') applyVideo();
                  if (e.key === 'Escape') setVideoModal({ ...videoModal, open: false });
                }}
                placeholder="YouTube URL"
                className="w-56 p-1 border rounded text-sm bg-white text-black"
              />
              <button onClick={applyVideo} className="px-2 py-1 bg-indigo-600 text-white rounded text-sm">
                Embed
              </button>
            </div>
          </div>
        )}

        {codeModal.open && (
          <div
            style={{ position: 'absolute', left: codeModal.left, top: codeModal.top, zIndex: 60 }}
            className="bg-white text-black border shadow rounded p-3 w-[420px] rte-dialog-box"
            onMouseDown={(e) => {
              // ensure clicks inside this dialog do not propagate to outside-click handler
              e.stopPropagation();
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <select
                value={codeModal.lang}
                onChange={(e) => setCodeModal({ ...codeModal, lang: e.target.value })}
                className="p-1 border rounded text-sm bg-white text-black"
              >
                <option value="javascript">javascript</option>
                <option value="typescript">typescript</option>
                <option value="python">python</option>
                <option value="java">java</option>
                <option value="c">c</option>
                <option value="text">text</option>
              </select>
              <div className="flex-1" />
              <button
                onClick={() => {
                  setCodeModal({ ...codeModal, open: false });
                }}
                className="text-sm p-1"
              >
                Cancel
              </button>
              <button onClick={applyCode} className="px-2 py-1 bg-indigo-600 text-white rounded text-sm">
                Insert
              </button>
            </div>
            <textarea
              value={codeModal.code}
              onChange={(e) => setCodeModal({ ...codeModal, code: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  setCodeModal({ ...codeModal, open: false });
                }
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  applyCode();
                }
              }}
              className="w-full h-40 p-2 border rounded font-mono text-sm bg-white text-black"
              placeholder="// paste code here"
              autoFocus
            />
            <div className="text-xs text-slate-400 mt-1">Press Ctrl/Cmd+Enter to insert</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RichTextEditor;
