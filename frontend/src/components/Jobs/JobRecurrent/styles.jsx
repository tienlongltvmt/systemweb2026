import { makeStyles } from "@material-ui/styles";

export default makeStyles(theme => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 28,
    },

    groupInput: {
        flex: 1,
        display: 'flex',
        alignItems: 'start',
        justifyContent: 'space-between',
        gap: 16,
    },

    flex1: {
        flex: 1,
    },

    actions: {
        display:'flex',
        alignItems: 'end',
        justifyContent: 'right',
    },
    buttonGroup: {
        display: 'flex',
        gap: 12,
        alignItems: 'end',
        justifyContent: 'flex-start',
        position: 'relative',
    },

    heading4: {
        color: '#151515',
        fontWeight: 500,
        fontSize: '20px',
        marginTop: 0,
        marginBottom: 0,
    },

    txtLabel: {
        color: '#151515',
        fontWeight: 500,
        fontSize: '14px',
        marginBottom: 12,
        lineHeight: '1.5'
    },

    textSearchButton: {
        fontWeight: 500,
        fontSize: '14px',
    }


}))