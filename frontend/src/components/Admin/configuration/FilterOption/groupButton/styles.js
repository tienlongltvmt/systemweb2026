import { colors } from '@constants/colors';

const styleButtonCommon = {
    width: 150,
    height: 32,
    padding: 0,
    paddingLeft: 4,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
};
export const styles = {
    iconStyles: {
        width: 10,
        height: 20,
    },
    buttonAdd: {
        ...styleButtonCommon,
        backgroundColor: colors.lightYellow,
        color: colors.white,
    },
    buttonImport: {
        ...styleButtonCommon,
        backgroundColor: colors.blue,
        color: colors.white,
    },
    buttonDownload: {
        ...styleButtonCommon,
        color: colors.blueActive,
        border: '1px solid #75A7FB',

    },
    buttonRemove: {
        ...styleButtonCommon,
        backgroundColor: colors.darkGray,
        color: colors.white,
        border: '1px solid #75A7FB',
    },
    buttonOpen: {
        ...styleButtonCommon,
        backgroundColor: colors.darkGray,
        color: colors.white,

    },
    buttonDelete: {
        ...styleButtonCommon,
        backgroundColor: colors.lightGray,
        color: colors.white,
    },
    buttonImportExcel: {
        ...styleButtonCommon,
        backgroundColor: colors.lightGray,
        color: colors.white,
    },
    boxUrgency: {
        width: 140, height: 30, borderWidth: 1,
        orderTopLeftRadius: 5, borderBottomLeftRadius: 5,
        display: 'flex', justifyContent: 'flex-start', alignItems: 'center',
    },
    boxNoUrgency: {
        width: 140, height: 30, borderWidth: 1, borderLeftWidth: 0,
        borderTopRightRadius: 5, borderBottomRightRadius: 5,
        display: 'flex', justifyContent: 'flex-start', alignItems: 'center',
    },
};