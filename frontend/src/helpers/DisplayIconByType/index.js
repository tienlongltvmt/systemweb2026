import { icons } from '@assets/index';

export const getIconByType = (type) => {
    switch (type) {
        case 'cms':
            return icons?.folderWithFiles;
        case 'task':
            return icons?.checklist;
        case 'service_desk':
            return icons?.settings;
        default:
            return icons?.folderWithFiles;
    }
};

export default getIconByType;


