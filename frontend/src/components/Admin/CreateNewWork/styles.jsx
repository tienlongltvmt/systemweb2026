import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    groupSelectDay: {
        display: 'grid',
        gridTemplateColumns: 'auto auto auto auto auto auto auto',
    },
    boxSelectDayActive: {
        background: '#007FFF',
        justifyContent: 'center',
        display: 'flex',
        alignItems: 'center',
        color: '#ffffff',
        height: 27,
        cursor: 'pointer',
    },
    boxSelectDay: {
        justifyContent: 'center',
        alignItems: 'center',
        display: 'flex',
        height: 27,
        cursor: 'pointer',

        '&:hover': {
            background: 'rgba(247, 194, 69, 0.2);',
        },
    },
    root: {
        padding: '0px 20px',
    },
    containerBox: {
        width: '100%',
        marginBottom: 64,
    },
    boxFirst: {
        marginTop: '16px',
    },
    'serviceId': {
        marginTop: '12px',
    },

    listBoxFirst: {},
    boxSecond: {
        marginTop: 32,
    },
    titleVertical: {
        color: '#000000',
    },
    boxMargin: {
        padding: '8px 16px',
        paddingLeft: 0,
        '& .MuiFormControl-root': {
            minHeight: 'unset',
        },
    },
    required: {
        color: 'red',
    },
    fieldsetCustom: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 46,
        marginTop: -7,
    },
    titleLegend: {
        fontSize: 10,
        fontWeight: 400,
        color: '#999999',
    },
    boxAttachment: {
        float: 'right',
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        marginTop: -12,
        marginRight: -12,
        height: 40,
        width: 108,
        backgroundColor: '#FFF3CF',
    },
    titleChooseFile: {
        textAlign: 'center',
        padding: '10px 0px',
        fontWeight: 400,
        fontSize: 14,
    },
    boxFile: {
        cursor: 'pointer',
        marginRight: 20,
    },
    groupFile: {
        display: 'flex',
        marginBottom: 10,
    },
    nameFile: {
        fontSize: 12,
        fontWeight: 500,
        color: '#75A7FB',
    },
    iconClose: {
        marginLeft: 20,
    },
    checkedCustom: {
        '& .MuiTypography-body1': {
            fontSize: 16,
            fontWeight: 600,
            lineHeight: '24px',
            color: '#000000',
        },
    },
    contentInput: {
        width: '100%',
        marginTop: -10,
    },
    boxPadding: {
        padding: '0px 10px',
    },
    fieldsetCustomDisable: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 46,
        marginTop: -7,
        backgroundColor: '#F5F5F5',
    },
    groupDelete: {
        float: 'right',
        display: 'flex',
        width: 42,
        height: 42,
        backgroundColor: '#F5F5F5',
        borderRadius: '0px 0px 4px 4px',
    },
    groupPlus: {
        float: 'left',
        display: 'flex',
        width: 42,
        height: 42,
        backgroundColor: '#F5F5F5',
        borderRadius: '0px 0px 4px 4px',
    },
    iconMinus: {
        textAlign: 'center',
        padding: '10px 11px 21px 11px',
    },
    buttonLeft: {
        backgroundColor: '#999999',
        borderRadius: 5,
        width: 165,
        cursor: 'pointer',
    },
    titleButton: {
        textAlign: 'center',
        padding: '10px 0px',
        color: '#FFFFFF',
        fontWeight: 500,
        fontSize: 14,
    },
    footer: {
        zIndex: 100,
        position: 'fixed',
        width: '100%',
        bottom: 0,
        left: 0,
        padding: '18px 16px',
        paddingLeft: 288,
        height: 60,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
        '& .MuiButton-root': {
            width: '124px !important',
            height: '36px !important',
        },
    },
    checkboxFooter: {
        display: 'flex',
        gap: 9,
    },
    groupButton: {
        display: 'flex',
        gap: 16,
        alignItems: 'center',
    },
    boxTextFiled: {
        '& .MuiTextField-root': {
            display: 'flex',
            alignItems: 'center',
            border: 'none',
            borderBottom: '1px solid gray',
            borderRadius: 0,
            background: '#F7F8FD',
            boxShadow: 'inset 0px -1px 0px rgb(0 0 0 / 25%)',
        },
    },
    filedAttributes: {
        display: 'flex',
        width: '100%',
    },
    listInfomationAttributes: {
        display: 'block',
        flexWrap: 'wrap',
    },
    disabled: {
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: 'rgba(0, 0, 0, 0.38) !important',
        },
    },
    boxMarginTemplate: {
        '& .MuiTextField-root': {
            display: 'flex',
            alignItems: 'center',
            borderRadius: 10,
            background: '#FFFFFF',
            border: '1px solid #D8D8D8',
            height: 36,
            '& .MuiInputBase-root': {
                height: 36,
            },
            '&::placeholder': {
                fontWeight: 400,
                fontSize: 14,
                lineHeight: '16px',
                color: '#646464',
            },
        },
    },
    
    heading: {
        fontWeight: 600,
        color: '#000000',
        fontSize: 24,
        maxWidth: '108px',
        width: '100%',
        lineGeight: '120%',
        marginRight: 40
    },
    headerBox1: {
        display: 'flex',
        marginBottom: '24px'
    },
    blockHeader: {
        borderBottom: 'none',
    },
    title: {
        fontWeight: '500',
        fontSize: '16px',
        lineDeight: '150%',
        letterSpacing: '0px',
    },
    listInfomation: {
        gap: '24px',
        display: 'flex',
        flexWrap: 'nowrap',
    },
    Button: {
        minWidth: 107,
        height: 36,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        lineHeight: '150%',
        padding: '12px 20px 12px 12px',
        fontWeight: 400,
        letterSpacing: '0px',
        boxShadow: 'unset',
    },
    gridGroup: {
        display: 'flex',
        flexDirection: 'column',
    },
    group: {
        gap: '12px',
        display: 'flex',
        marginTop: '10px',
    },
    '@media (max-width:750px)': {
        group: {
            flexDirection: 'column',
        },
    },

    headerBox: {
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    titleHeader: {
        lineHeight: '28.8px',
        fontSize: '24px',
        fontWeight: '600',
        color: '#151515',
        marginRight: '40px',
    },
    bieuMau: {
        color: '#006FEE',
        fontSize: '15px',
        fontWeight: '500',
        lineHeight: '24px',
        cursor: 'pointer',
    },
    columnItem: {
        background: '#F8F8F8',
        padding: '16px',
        marginBottom: '12px',
        marginTop: '12px',
        borderRadius: '16px',
        fontSize: 16,
        fontWeight: 600,
        lineHeight: '24px',
    },
    columnItemChild: {
        background: '#FFFFFF',
        padding: '12px',
        borderRadius: '16px',
    },
    '@media(max-width:600px)': {
        headerNewWork: {
            '& .MuiGrid-root': {
                flexDirection: 'column',
                flexWrap: 'nowrap',
                maxWidth: 'unset',
            },
        },
    },
    '@media (min-width: 960px)': {
        'MuiGrid-grid-md-4': {
            maxWidth: '100% !important',
            flexBasis: '100% !important',
        }
    },
    listGroup : {
        padding: '16px 0px',
        
    },
    title: {
        lineHeight: '24px !important',
        fontSize: '20px !important',
        fontWeight: 600,
        color: 'rgb(21, 21, 21)',
        cursor: 'pointer',
    },
    title_1: {
        marginTop: 16,
        lineHeight: '150%',
        fontSize: '16px !important',
        fontWeight: 500,
        color: '#151515',
        marginTop: 21
        // cursor: 'pointer',
    },
}));
