import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    fieldsetCustom: {
        border: `1px solid ${colors?.borderGray}`,
        borderRadius: 20,
        height: 46,
        marginTop : -7
    },
    fieldsetCustomDisable: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 46,
        backgroundColor:'#F5F5F5',
        marginTop : -7
    },
    titleLegend: {
        fontSize: 10,
        fontWeight: 400,
        color: colors?.darkGray,
    },
    contentInput: {
        width: '100%',
    },
    input: {
        padding:0,
        '& .MuiInputBase-input': {
            backgroundColor: colors.blueOpacity,
        },
        '& .MuiOutlinedInput-multiline ': {
            backgroundColor: colors.blueOpacity,
        },
        '&::placeholder': {
            color: colors?.mediumGray
        },
    },
    placeHolder: {
        color: colors?.colorPlaceHolder, fontStyle: 'italic'
    },
    placeHolderDisable: {
        color: colors?.mediumGray, fontStyle: 'italic'
    },
    titleVertical: {
        marginBottom: 6,
        fontWeight: 500,
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 11,
        marginTop: 0,
    },
}));