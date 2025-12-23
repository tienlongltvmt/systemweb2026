import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    columnItem: {
        background: '#F8F8F8',
        padding: '16px',
        marginBottom: '12px',
        marginTop: '12px',
        borderRadius: '16px',
    },
    columnItemChild: {
        background: '#FFFFFF',
        // padding: '12px',
        borderRadius: '16px',
    },
    checkedCustom: {
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: '#000000',
        },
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
    '@media(max-width:600px)': {
        headerNewWork: {
            '& .MuiGrid-root': {
                flexDirection: 'column',
                flexWrap: 'nowrap',
                maxWidth: 'unset',
            },
        },
    },
}));
