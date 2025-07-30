import { makeStyles } from "@material-ui/styles";

export default makeStyles(theme => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    listItem: {
        padding: '16px 12px !important',
        borderRadius: 6,
        width: '250px',
        '& .MuiTypography-root': {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            width: '100%',
            whiteSpace: 'nowrap',
        }
    },
    selectedRow: {
        background: '#F8EDE3 !important'
    }
}))