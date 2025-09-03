import Markdown from "markdown-to-jsx";
import PropTypes from "prop-types";
import { useState } from "react";

const CustomMarkdown = ({ text, references }) => {
  const [selectedSource, setSelectedSource] = useState(null);
  const [showSourceModal, setShowSourceModal] = useState(false);

  if (typeof text !== "string") return ""; // Safety check
  let referenceLink = "";
  if (references && references.file_path) {
    const blobUrl = references.file_path.toLowerCase();
    console.log('blobstorageurl:', references.file_path);

    if (blobUrl.endsWith(".mp4")) {
      // Ensure at least one blank line before the link
      const needsNewline = !text.endsWith('\n\n');
      const encodedUrl = encodeURI(references.file_path);
      referenceLink = `${needsNewline ? '\n\n' : ''}[🎬 View Video](${encodedUrl})`;
      if (references.timestamp) {
        referenceLink += ` (at ${references.timestamp})`;
      }
    } else if (references.page_numbers) {
      // Default document link with page number
      const firstPage = references.page_numbers.split("-")[0].trim();
      const pdfUrl = `${references.file_path}#page=${firstPage}`;
      referenceLink = `\n\n[📄 Reference (Page ${firstPage})](${pdfUrl})`;
    } else {
      // If no page number but valid blobstorageurl (e.g., .docx, .xlsx, .pdf)
      referenceLink = `\n\n[📁 View Document](${encodeURI(references.file_path)})`;
    }
  }

  const finalText = text + referenceLink;

  // Function to extract sources from references
  const extractSources = (refs) => {
    if (!refs) return [];
    
    const sources = [];
    
    // If references has a sources array (from streaming API)
    if (refs.sources && Array.isArray(refs.sources)) {
      return refs.sources.map((source, index) => ({
        id: index,
        title: source.title || `Source ${index + 1}`,
        content: source.content || '',
        metadata: source.metadata || {}
      }));
    }
    
    // If references has file_path (from regular API)
    if (refs.file_path) {
      const fileName = refs.file_path.split('/').pop() || 'Document';
      sources.push({
        id: 1,
        title: fileName,
        content: refs.reference_text || '',
        metadata: {
          file_path: refs.file_path,
          page_numbers: refs.page_numbers,
          timestamp: refs.timestamp
        }
      });
    }
    
    // If references has multiple files
    if (refs.files && Array.isArray(refs.files)) {
      refs.files.forEach((file, index) => {
        sources.push({
          id: index + 1,
          title: file.title || `Source ${index + 1}`,
          content: file.content || '',
          metadata: file.metadata || {}
        });
      });
    }
    
    return sources;
  };

  const sources = extractSources(references);

  const handleSourceClick = (source) => {
    setSelectedSource(source);
    setShowSourceModal(true);
  };

  const closeSourceModal = () => {
    setShowSourceModal(false);
    setSelectedSource(null);
  };

  return (
    <div>
      <Markdown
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
        {finalText}
      </Markdown>
      
      {/* Sources Display Section */}
      {sources.length > 0 && (
        <div className="sources-section">
          <div className="sources-label">
            Sources:
          </div>
          <div className="sources-container">
            {sources.map((source) => (
              <button
                key={source.id}
                className="source-pill"
                onClick={() => handleSourceClick(source)}
                title={source.title}
              >
                {source.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Source Details Modal */}
      {showSourceModal && selectedSource && (
        <div className="source-modal-overlay" onClick={closeSourceModal}>
          <div className="source-modal" onClick={(e) => e.stopPropagation()}>
            <div className="source-modal-header">
              <h3>{selectedSource.title}</h3>
              <button className="source-modal-close" onClick={closeSourceModal}>
                ×
              </button>
            </div>
            <div className="source-modal-content">
              {selectedSource.content && (
                <div className="source-content">
                  <h4>Content:</h4>
                  <p>{selectedSource.content}</p>
                </div>
              )}
              {selectedSource.metadata && Object.keys(selectedSource.metadata).length > 0 && (
                <div className="source-metadata">
                  <h4>Metadata:</h4>
                  <pre>{JSON.stringify(selectedSource.metadata, null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

CustomMarkdown.propTypes = {
  text: PropTypes.string,
  references: PropTypes.oneOfType([
    PropTypes.shape({
      blobstorageurl: PropTypes.string,
      page_numbers: PropTypes.string,
      reference_text: PropTypes.string,
      file_path: PropTypes.string,
      timestamp: PropTypes.string,
    }),
    PropTypes.shape({
      sources: PropTypes.arrayOf(PropTypes.shape({
        title: PropTypes.string,
        content: PropTypes.string,
        metadata: PropTypes.object
      }))
    }),
    PropTypes.shape({
      files: PropTypes.arrayOf(PropTypes.shape({
        title: PropTypes.string,
        content: PropTypes.string,
        metadata: PropTypes.object
      }))
    })
  ]),
};

export default CustomMarkdown;
