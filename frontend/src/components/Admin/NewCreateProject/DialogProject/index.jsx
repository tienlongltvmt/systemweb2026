// created by vandao 13/04/2022
import React from 'react';
import { useParams } from 'react-router';
import CancelProjectDialog from './CancelProjectDialog';
import ContinueProjectDialog from './ContinueProjectDialog';
import PauseProjectDialog from './PauseProjectDialog';
import CompletedProjectDialog from './CompletedProjectDialog';
import ContinueProjectCompletedDialog from './ContinueProjectCompletedDialog';
import ClosedProjectDialog from './ClosedProjectDialog';

const DialogProject = (props) => {
    const { type, open, onClose } = props;

    const { id } = useParams();

    const getType = (type) => {
        switch (type) {
            case 'action_hold':
                return 'hold';
            case 'action_hold_to_doing':
                return 'hold_to_doing';
            case 'action_cancel':
                return 'cancel';
            case 'action_completed':
                return 'action_completed';
            case 'action_continue_doing':
                return 'continue_doing';
            case 'action_closed':
                return 'closed';
            default:
                return '';
        }
    };
    return (
        <>
            {type === 'action_hold' && (
                <PauseProjectDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={getType(type)}
                    id={+id}
                />
            )}
            {type === 'action_hold_to_doing' && (
                <ContinueProjectDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={getType(type)}
                    id={+id}
                />
            )}
            {type === 'action_cancel' && (
                <CancelProjectDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={getType(type)}
                    id={+id}
                />
            )}
            {type === 'action_completed' && (
                <CompletedProjectDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={getType(type)}
                    id={+id}
                />
            )}
            {type === 'action_continue_doing' && (
                <ContinueProjectCompletedDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={getType(type)}
                    id={+id}
                />
            )}
            {type === 'action_closed' && (
                <ClosedProjectDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={getType(type)}
                    id={+id}
                />
            )}
        </>
    );
};

export default DialogProject;
