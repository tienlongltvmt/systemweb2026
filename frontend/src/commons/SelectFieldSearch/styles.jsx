import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    textErrorForm: {
        color: colors.redC1,
        fontSize: 12,
        marginTop: 8,
    },
    menu: {
        height: 300,
        overflowX: 'hidden',
        overflowY: 'auto',
    },
    title: {
        fontSize: 14,
        color: '#151515',
        fontWeight: 500,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: '100%',
        display: 'block'
    },
    titleVertical: {
        fontSize: 14,
        color: '#7C8694',
        fontStyle: 'normal',
    },
    required: {
        color: colors.redC1,
    },
    formControlDisable: {
        '& .select__indicator': {
            display: 'none',
        },
    },
    formControlStyle: {
        width: '100%',
    },
    divLoadMore: {
        position: 'absolute',
        zIndex: 1,
        top: 0,
        bottom: 0,
        right: 0,
        left: 0,
        width: '100%',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
        boxShadow: '0 0 0 1px hsl(0deg 0% 0% / 10%), 0 4px 11px hsl(0deg 0% 0% / 10%)',
        borderRadius: 4,
        backgroundColor: 'hsl(0, 0%, 100%);',
    },
    BoxCheckboxDepartment: {
        display: 'flex',
        alignItems: 'center',
    },
}));
