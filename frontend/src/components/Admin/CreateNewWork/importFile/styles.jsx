import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
 
    label: {
        fontSize: 16,
    },
    titleHeader: {
        fontSize: 24,
        fontWeight: '400',
        color: colors.black,
    },
    boxHeader: {
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 18,
    },
    boxSelect: {
        height: 40,
        minHeight: 40,
        width: 150,
        margin: 0,
        paddingBottom: 10,
        borderWidth: 1,
        // borderColor: colors?.skyGray,
        // borderStyle: "solid",
        borderRadius: 5,
    },
    //////////////////////////
    formControl: {
        '& .MuiFormControl-marginNormal': {
            marginTop: 0,
            marginBottom: 0,
        },
        minHeight: 40,
    },
    boxTotal: {
        width: 140,
        height: 30,
        borderWidth: 1,
        borderRightWidth: 0,
        // borderColor: colors?.lightGray,
        // borderStyle: "solid",
        borderTopLeftRadius: 5,
        borderBottomLeftRadius: 5,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    boxUrgency: {
        width: 140,
        height: 30,
        borderWidth: 1,
        // borderColor: colors?.lightGray,
        // borderStyle: "solid",
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    boxNoUrgency: {
        width: 140,
        height: 30,
        borderWidth: 1,
        borderLeftWidth: 0,
        // borderColor: colors?.lightGray,
        // borderStyle: "solid",
        borderTopRightRadius: 5,
        borderBottomRightRadius: 5,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    txtTotal: {
        fontSize: 14,
        fontWeight: 700,
        color: colors.black,
    },
    txtNameField: {
        fontSize: 14,
        fontWeight: 400,
        color: colors.black,
    },
    txtDepartmentName: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.black,
    },
    boxSearch: {
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        height: '40px',
        '& .MuiTypography-body1': {
            fontSize: 16,
            color: '#464E5F',
        },
        '& .select__placeholder': {
            '& .MuiTypography-root': {
                fontSize: 14,
                fontWeight: 400,
                color: '#ccced2',
                fontStyle: 'italic',
            },
        },
    },
    BoxSearchInput: {
        width: '100%',
        height: 40,
        '& .MuiBox-root': {
            paddingTop: 0,
        },
        '& .MuiInputBase-root': {
            height: '40px !important',
        },
    },
    boxSearchContainer: {
        width: '100%',
        // display: "flex",
        // justifyContent: "space-between",
        // alignItems: "center",
        // paddingBottom: 35,
        borderWidth: 0,
        borderTopWidth: 1,
        borderColor: '#EBEBEB',
        borderStyle: 'solid',
        paddingTop: 16,
    },
    formImport: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: 650,
        minHeight: 80,
    },
    fileSelect: {
        textAlign: 'center',
        width: '100%',
    },
    txtLabel: {
        textAlign: 'left',
        fontSize: 16,
        fontWeight: 500,
        color: '#151515',
    },
    uploadBox: {
        marginTop: 8,
        borderRadius: 12,
        border: '1px dashed #D1D5DB',
        backgroundColor: '#F9FAFB',
        padding: '24px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
    },
    uploadIcon: {
    },
    uploadMainText: {
        fontSize: 16,
        fontWeight: 500,
        color: '#111827',
        marginBottom: 4,
    },
    uploadLinkText: {
        color: '#007FFF',
        textDecoration: 'underline',
        fontSize: 16
    },
    uploadSubText: {
        fontSize: 14,
        color: '#7C8694',
    },
    cancel: {
        marginTop: 30,
        height: 40,
        backgroundColor: '#ffffff',
        color: '#949494',
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#949494',
        borderStyle: 'solid',
        '&:hover': {
            backgroundColor: '#ffffff',
            color: '#222',
        },
        marginRight: 14,
        width: 162,
        cursor: 'pointer',
    },
    submitActionBottom: {
        marginTop: 30,
        height: 40,
        backgroundColor: '#007FFF',
        color: 'white',
        '&:hover': {
            backgroundColor: '#007FFF',
        },
        borderRadius: 5,
        width: 162,
        cursor: 'pointer',
    },
    submitDownloadErrorBottom: {
        marginTop: 30,
        height: 40,
        backgroundColor: '#007FFF',
        color: 'white',
        '&:hover': {
            backgroundColor: '#007FFF',
        },
        borderRadius: 5,
        width: 162,
        cursor: 'pointer',
    },
    boxDialogReport: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: '50px',
    },
    errorDetail: {
        borderRadius: '0.25rem',
    },
    errorDetailContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      background: '#FFEDED',
      padding: 16
    },
    errorLine: {
        color: colors.redC1,
        textAlign: 'left',
        fontSize: 16,
        lineHeight: '150%',
        fonWeight: 400,
        margin: 0
    },
    searchField: {
        height: '40px !important',
    },
    errorStatistic: {
        margin: 'auto',
        color: colors.black,
        justifyContent: 'space-between',
        display: 'flex',
        marginBottom: 10,
    },
    statusActionValidated: {
        backgroundColor: '#cbf5cd',
        color: '#0eab38',
        height: 30,
        width: 80,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
    },
    statusActionExpire: {
        backgroundColor: '#f5d2d0',
        color: '#e82f25',
        height: 30,
        width: 90,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
    },
    footer:{
        marginTop:24
    },
    fieldsetCustom: {
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 40,
        width: 350
    },
    titleLegend: {
        fontSize: 10,
        fontWeight: 400,
        color: '#999999',
    },
    boxAttachment: {
        float: 'right',
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        marginTop: -6,
        marginRight: -12,
        height: 40,
        width: 108,
        backgroundColor: '#E7E7E7'
    },
    titleChooseFile: {
        textAlign: 'center',
        padding: '10px 0px',
        fontWeight: 400,
        fontSize: 14
    },
    boxFile: {
        cursor: 'pointer',
    },
    groupFile: {
        display: 'flex',
        marginBottom: 10
    },
    nameFile: {
        fontSize: 14,
        fontWeight: 500,
        color: '#1C2D44'
    },
    nameFileError: {
        fontSize: 12,
        fontWeight: 500,
        color: '#ee0808'
    },
    iconClose: {
        marginLeft: 20,
        cursor: 'pointer',
        transform: 'translateY(2px)'
    },
    errorTitle: {
      fontSize: 18,
      fontWeight: 500,
      lineHeight: '150%',
      color: colors.systemBlack,
      textAlign: 'left'
    },

    '@media (max-width: 836px)': {
        boxContainer: {
            display: 'block',
        },
    },
}));
