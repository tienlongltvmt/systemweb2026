import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    formControl: {
        '& .MuiOutlinedInput-root': {
            marginTop: 0,
            marginBottom: 0,
            borderRadius: 20,
            height: 40,
            backgroundColor: '#FFFFFF',
        },
        '& .select__single-value--is-disabled': {
            color: '#000',
        },
        width: '100%',
    },
    textErrorForm: {
        color: '#EE0000',
        fontSize: 12,
        marginTop: 0,
        lineHeight: '150%',
        letterSpacing: 0,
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
    },
    titleVertical: {
        color: colors.brandMainC600, // #7C8694
        fontStyle: 'normal',
        fontFamily: 'Inter',
        opacity: 1,
    },
    required: {
        color: colors.redC1,
    },
    formControlDisable: {
        '& .select__indicator': {
            display: 'none',
        },
    },
    BoxCheckboxDepartment: {
        display: 'flex',
        alignItems: 'center',
    },
    contentInputError: {
        borderColor: colors.redC1,
    }
}));
