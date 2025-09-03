import { Modal } from "react-bootstrap";
import PropTypes from "prop-types";

const FAQComponent = ({ show, faqData, close, title }) => {
  return (
    <Modal show={show} backdrop="static">
      <Modal.Header closeButton onClick={close}>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>{faqData}</Modal.Body>
    </Modal>
  );
};

FAQComponent.propTypes = {
  show: PropTypes.bool,
  close: PropTypes.func,
  faqData: PropTypes.object,
  title: PropTypes.string,
};

export default FAQComponent;
