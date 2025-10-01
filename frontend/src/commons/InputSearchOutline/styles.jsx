import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    
    contentInput: {
        width: '100%',
        padding: '0px 0px',
        backgroundColor: 'transparent',
        borderRadius: 0,
        minHeight: 24,
        height: 24,
        color: 'inherit',
        fontSize: 12,
        '& .MuiInputBase-root': {
            minHeight: 24,
            color: 'inherit',
            fontSize: 12,
            fontWeight: 500,
            '& input': {
                height:'unset',
                '&::placeholder': {
                    color: '#677383', fontWeight: 500, fontStyle: 'normal', fontFamily: 'Inter', opacity: 1
                }
            }
        },
    },
    contentInputDisable: {
        width: '100%',
        padding: '0px 0px',
        backgroundColor: colors.smokeWhite,
        borderRadius: 0,
        height: 24,
        minHeight: 24,
        fontSize: 12,
        color: 'inherit',
        '& .MuiInputBase-root': {
            minHeight: 24,
            color: 'inherit',
        }
    },
    iconRight: {
        width: 24, height: 24,
        display: 'flex', justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 0,
    },
    searchIcon: {
        width: 16, height: 16,
    }
}));
