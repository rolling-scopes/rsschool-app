import useAlertModal from '@/stores/alert-modal';

export const errorHandler = (error: unknown) => {
  useAlertModal().showAlertModal('modal.header.error', String(error));
};

export default errorHandler;
