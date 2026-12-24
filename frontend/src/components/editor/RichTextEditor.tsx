
import { useState } from "react";
import { Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";

import {
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2,
  Minus,
  Quote,
} from "lucide-react";

import "./RichTextEditor.css";

interface RichTextEditorProps {
  content?: string;
  onChange?: (content: string) => void;
  placeholder?: string;
  editable?: boolean;
}

function RichTextEditor({
  content = "",
  onChange,
  placeholder = "Start writing your content here...",
  editable = true,
}: RichTextEditorProps) {
  const [rewriting, setRewriting] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    editable,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "rich-editor-content",
      },
    },
  });

  const handleAiRewrite = async () => {
    if (!editor || rewriting) return;

    const { from, to, empty } = editor.state.selection;

    if (empty) {
      toast.error("Please select some text to rewrite.");
      return;
    }

    const selectedText = editor.state.doc.textBetween(
      from,
      to,
      "\n"
    );

    const instruction = window.prompt(
      "How would you like AI to rewrite the selected text?",
      "Improve clarity and flow"
    );

    if (!instruction?.trim()) return;

    try {
      setRewriting(true);

      const response = await api.post("rewrite/", {
        text: selectedText,
        instruction: instruction.trim(),
        tone: "professional",
      });

      const result = response.data;

      const rewrittenText =
        result.data?.rewritten_text ??
        result.rewritten_text ??
        result.data?.rewritten_content ??
        result.rewritten_content;

      if (
        typeof rewrittenText !== "string" ||
        !rewrittenText.trim()
      ) {
        throw new Error("No rewritten content was returned.");
      }

      editor
        .chain()
        .focus()
        .insertContentAt(
          { from, to },
          [{ type: "text", text: rewrittenText }]
        )
        .run();

      toast.success("Selected text rewritten successfully.");
    } catch (error) {
      console.error("AI rewrite error:", error);
      toast.error("Unable to rewrite selected text.");
    } finally {
      setRewriting(false);
    }
  };

  if (!editor) {
    return (
      <div className="rich-editor-loading">
        Loading editor...
      </div>
    );
  }

  const toolbarButton = (
    label: string,
    icon: React.ReactNode,
    action: () => void,
    active = false,
    disabled = false
  ) => (
    <button
      type="button"
      className={`editor-toolbar-button ${active ? "active" : ""}`}
      onMouseDown={(event) => event.preventDefault()}
      onClick={action}
      title={label}
      aria-label={label}
      disabled={disabled}
    >
      {icon}
    </button>
  );

  return (
    <div className="rich-editor">
      <div className="rich-editor-toolbar">
        {/* AI Rewrite */}
        <div className="editor-toolbar-group">
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleAiRewrite}
            disabled={rewriting || !editable}
            className="flex h-9 items-center gap-2 rounded-lg bg-[#7049D8] px-3 text-xs font-semibold text-white transition hover:bg-[#5E38C5] disabled:cursor-not-allowed disabled:opacity-50"
            title="Select text first, then rewrite it with AI"
          >
            <Sparkles size={15} />
            {rewriting ? "Rewriting..." : "AI Rewrite"}
          </button>
        </div>

        <div className="editor-toolbar-divider" />

        <div className="editor-toolbar-group">
          {toolbarButton(
            "Bold",
            <Bold size={17} />,
            () => editor.chain().focus().toggleBold().run(),
            editor.isActive("bold")
          )}

          {toolbarButton(
            "Italic",
            <Italic size={17} />,
            () => editor.chain().focus().toggleItalic().run(),
            editor.isActive("italic")
          )}

          {toolbarButton(
            "Strikethrough",
            <Strikethrough size={17} />,
            () => editor.chain().focus().toggleStrike().run(),
            editor.isActive("strike")
          )}
        </div>

        <div className="editor-toolbar-divider" />

        <div className="editor-toolbar-group">
          {toolbarButton(
            "Heading 1",
            <Heading1 size={17} />,
            () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
            editor.isActive("heading", { level: 1 })
          )}

          {toolbarButton(
            "Heading 2",
            <Heading2 size={17} />,
            () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
            editor.isActive("heading", { level: 2 })
          )}

          {toolbarButton(
            "Heading 3",
            <Heading3 size={17} />,
            () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
            editor.isActive("heading", { level: 3 })
          )}
        </div>

        <div className="editor-toolbar-divider" />

        <div className="editor-toolbar-group">
          {toolbarButton(
            "Bullet List",
            <List size={17} />,
            () => editor.chain().focus().toggleBulletList().run(),
            editor.isActive("bulletList")
          )}

          {toolbarButton(
            "Numbered List",
            <ListOrdered size={17} />,
            () => editor.chain().focus().toggleOrderedList().run(),
            editor.isActive("orderedList")
          )}

          {toolbarButton(
            "Blockquote",
            <Quote size={17} />,
            () => editor.chain().focus().toggleBlockquote().run(),
            editor.isActive("blockquote")
          )}
        </div>

        <div className="editor-toolbar-divider" />

        <div className="editor-toolbar-group">
          {toolbarButton(
            "Align Left",
            <AlignLeft size={17} />,
            () => editor.chain().focus().setTextAlign("left").run(),
            editor.isActive({ textAlign: "left" })
          )}

          {toolbarButton(
            "Align Center",
            <AlignCenter size={17} />,
            () => editor.chain().focus().setTextAlign("center").run(),
            editor.isActive({ textAlign: "center" })
          )}

          {toolbarButton(
            "Align Right",
            <AlignRight size={17} />,
            () => editor.chain().focus().setTextAlign("right").run(),
            editor.isActive({ textAlign: "right" })
          )}

          {toolbarButton(
            "Justify",
            <AlignJustify size={17} />,
            () => editor.chain().focus().setTextAlign("justify").run(),
            editor.isActive({ textAlign: "justify" })
          )}
        </div>

        <div className="editor-toolbar-divider" />

        <div className="editor-toolbar-group">
          {toolbarButton(
            "Horizontal Rule",
            <Minus size={17} />,
            () => editor.chain().focus().setHorizontalRule().run()
          )}

          {toolbarButton(
            "Undo",
            <Undo2 size={17} />,
            () => editor.chain().focus().undo().run(),
            false,
            !editor.can().undo()
          )}

          {toolbarButton(
            "Redo",
            <Redo2 size={17} />,
            () => editor.chain().focus().redo().run(),
            false,
            !editor.can().redo()
          )}
        </div>
      </div>

      <div className="rich-editor-body">
        <EditorContent editor={editor} />
      </div>

      <div className="rich-editor-footer">
        <span>Rich Text Editor</span>
        <span>
          {editor.storage.characterCount?.characters?.() ??
            editor.getText().length} characters
        </span>
      </div>
    </div>
  );
}

export default RichTextEditor;
