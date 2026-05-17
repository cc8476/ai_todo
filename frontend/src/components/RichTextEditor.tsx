import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { useEffect } from 'react';

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
}

export default function RichTextEditor({ content, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        code: false,
        blockquote: false,
        horizontalRule: false,
      }),
      Image.configure({
        inline: false,
        allowBase64: true,
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-xl max-w-none focus:outline-none w-full px-6 py-5',
      },
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items;
        
        if (items) {
          for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
              event.preventDefault();
              const file = items[i].getAsFile();
              
              if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                  const base64 = e.target?.result as string;
                  if (base64) {
                    editor?.chain().focus().setImage({ src: base64, alt: '图片' }).run();
                  }
                };
                reader.readAsDataURL(file);
              }
              return true;
            }
          }
        }
        
        return false;
      },
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="w-full">
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all">
        <EditorContent 
          editor={editor} 
          className="rich-text-editor"
        />
      </div>
      
      <style>{`
        .rich-text-editor {
          width: 100%;
        }
        
        .rich-text-editor .ProseMirror {
          min-height: calc(100vh - 320px);
          padding: 1.5rem;
          outline: none;
          width: 100%;
        }
        
        .rich-text-editor .ProseMirror p {
          margin: 0 0 0.75rem 0;
        }
        
        .rich-text-editor .ProseMirror p:last-child {
          margin-bottom: 0;
        }
        
        .rich-text-editor .ProseMirror img {
          max-width: 100%;
          height: auto;
          border-radius: 0.5rem;
          margin: 0.5rem 0;
        }
        
        .rich-text-editor .ProseMirror img.ProseMirror-selectednode {
          outline: 2px solid #6366f1;
          outline-offset: 2px;
        }
        
        .rich-text-editor .ProseMirror ul,
        .rich-text-editor .ProseMirror ol {
          padding-left: 1.5rem;
          margin: 0.5rem 0;
        }
        
        .rich-text-editor .ProseMirror ul {
          list-style-type: disc;
        }
        
        .rich-text-editor .ProseMirror ol {
          list-style-type: decimal;
        }
        
        .rich-text-editor .ProseMirror strong {
          font-weight: 600;
        }
        
        .rich-text-editor .ProseMirror em {
          font-style: italic;
        }
        
        .rich-text-editor .ProseMirror code {
          background-color: #f1f5f9;
          border-radius: 0.25rem;
          padding: 0.125rem 0.25rem;
          font-family: monospace;
        }
        
        .rich-text-editor .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #9ca3af;
          pointer-events: none;
          height: 0;
        }
      `}</style>
    </div>
  );
}
