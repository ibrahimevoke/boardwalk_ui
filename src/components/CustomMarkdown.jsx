import { useMemo, useState } from "react";
import Markdown from "markdown-to-jsx";
import PropTypes from "prop-types";
import "../styles/tableStyle.css";
import "../styles/sourcesModal.css"

const CustomMarkdown = ({ text, references, sources = [] }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState(null);

  const isValidText = typeof text === "string";

  // --- Build reference link ---
//   const referenceLink = useMemo(() => {
//     if (!references || !references.file_path) return "";
//     const blobUrl = references.file_path.toLowerCase();

//     if (blobUrl.endsWith(".mp4")) {
//       const needsNewline = !text.endsWith("\n\n");
//       const encodedUrl = encodeURI(references.file_path);
//       let link = `${needsNewline ? "\n\n" : ""}[🎬 View Video](${encodedUrl})`;
//       if (references.timestamp) link += ` (at ${references.timestamp})`;
//       return link;
//     } else if (references.page_numbers) {
//       const firstPage = references.page_numbers.split("-")[0].trim();
//       const pdfUrl = `${references.file_path}#page=${firstPage}`;
//       return `\n\n[📄 Reference (Page ${firstPage})](${pdfUrl})`;
//     } else {
//       return `\n\n[📁 View Document](${encodeURI(references.file_path)})`;
//     }
//   }, [references, text]);

  // --- Final markdown (text is already cleaned) ---
  const finalMarkdown = useMemo(() => {
    if (!isValidText) return "";
    // return text + referenceLink; //reference text removed from response
    return text;
  }, [text, isValidText]);

  // --- Normalize sources for pills ---
  const normalizedSources = useMemo(() => {
    if (!Array.isArray(sources)) return [];
    return sources.map((s, i) => {
      const meta = s.metadata || {};
      const titleFromMeta =
        meta.source_title ||
        (meta.file_path ? meta.file_path.split("/").pop() : null);

      return {
        indexLabel: `Source ${i + 1}`,
        title: s.title || s.source_title || titleFromMeta || "Untitled Source",
        metadata: meta,
        content: s.full_content || s.content || "",
      };
    });
  }, [sources]);

  if (!isValidText) return "";

  return (
    <div>
      {/* 1) Markdown content */}
      <Markdown
        className="markdown-wrapper"
        options={{
          overrides: {
            a: {
              component: ({ href, children, ...props }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link"
                  {...props}
                >
                  {children}
                </a>
              ),
            },
          },
        }}
      >
        {finalMarkdown}
      </Markdown>

      {/* 2) Source pills */}
      {normalizedSources.length > 0 && (
        <div className="sources-section">
          <div className="sources-label">Sources:</div>
          <div className="sources-container">
            {normalizedSources.map((src, idx) => (
              <button
                key={idx}
                className="source-pill"
                onClick={() => {
                  setSelectedSource(src);
                  setIsModalOpen(true);
                }}
                title={src.title}
              >
                {src.indexLabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3) Modal */}
      {isModalOpen && selectedSource && (
        <div
          className="source-modal-overlay"
          onClick={() => setIsModalOpen(false)}
        >
          <dialog
            className="source-modal"
            onClick={(e) => e.stopPropagation()}
            aria-modal="true"
          >
            <div className="source-modal-header">
              <div className="modal-header">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="bookmark-icon"
                    viewBox="0 0 24 24"
                    fill="#1E73E8" // Blue color
                >
                    <path d="M6 2a2 2 0 0 0-2 2v18l8-4 8 4V4a2 2 0 0 0-2-2H6z" />
                </svg>
                <h3>Source Details</h3>
              </div>
              {/* <button
                className="source-modal-close"
                aria-label="Close"
                onClick={() => setIsModalOpen(false)}
              >
                ×
              </button> */}
            </div>

            <div className="source-modal-content">
                <h4 className="source-title">
                    {selectedSource.metadata?.file_path ? (
                        <a
                        href={
                          selectedSource.metadata?.page_number
                          ? `${selectedSource.metadata.file_path}#page=${
                              selectedSource.metadata?.page_number}`
                          : selectedSource.metadata.file_path
                      }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-link"
                        >
                        {selectedSource.title || "Untitled Source"}
                        </a>
                    ) : (
                        selectedSource.title || "Untitled Source"
                    )}
                </h4>


              <div className="source-metadata">
                <div className="meta-heading">Metadata:</div>
                <pre>
                  {JSON.stringify(selectedSource.metadata || {}, null, 2)}
                </pre>
              </div>

              <div className="source-content">
                <div className="meta-heading">Content:</div>
                <pre>{selectedSource.content || "No content available."}</pre>
              </div>
            </div>

            <div className="source-modal-footer">
              <button
                className="close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                CLOSE
              </button>
            </div>
          </dialog>
        </div>
      )}
    </div>
  );
};

CustomMarkdown.propTypes = {
  text: PropTypes.string,
  references: PropTypes.shape({
    file_path: PropTypes.string,
    page_numbers: PropTypes.string,
    reference_text: PropTypes.string,
    timestamp: PropTypes.string,
  }),
  sources: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string,
      source_title: PropTypes.string,
      full_content: PropTypes.string,
      content: PropTypes.string,
      metadata: PropTypes.object,
    })
  ),
};

export default CustomMarkdown;
