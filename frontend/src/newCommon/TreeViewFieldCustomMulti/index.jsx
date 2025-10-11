import React, { useState, useEffect } from 'react';
import {
    TextField,
    CircularProgress,
    ClickAwayListener,
    Paper,
    IconButton,
    InputAdornment,
    Typography,
    Chip,
} from '@material-ui/core';
import { TreeItem, TreeView } from '@material-ui/lab';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import CloseIcon from '@material-ui/icons/Close';
import useStyles from './styles';
import { useController } from 'react-hook-form';
import icons from '@assets/icon';

const ALL_NODE = { id: '0', name: 'Tất cả' };

export default function TreeViewFieldCustomMulti({
    name,
    label,
    data = [],
    onSelect,
    isLoading,
    control,
    defaultValue = '',
    require,
    requireSignal,
    classesOverride = {},
    isMulti = false,
}) {
    const {
        field: { value, onChange, ref },
    } = useController({
        name,
        control,
        rules: { required: require || requireSignal },
        defaultValue: defaultValue ?? (isMulti ? [] : null),
    });


    const classes = useStyles();
    const [expanded, setExpanded] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [open, setOpen] = useState(false);

    const handleSelectNode = (node) => {
    setOpen(false);
    if (isMulti) {
        const current = Array.isArray(value) ? value : [];
        const exists = current.some((item) => item.id === node.id);
        if (!exists) {
            const newValue = [...current, node];
            onChange(newValue);
            onSelect?.(newValue);
        }
        } else {
            const selected = node?.id ? node : null;
            onChange(selected);
            onSelect?.(selected);
        }
    };


    const handleClearSelection = () => {
        onChange(isMulti ? [] : null);
        onSelect?.(isMulti ? [] : null);
        if (!isMulti) setOpen(false);
    };

    const handleToggle = (e, nodeIds) => setExpanded(nodeIds);

    // const handleSelectAll = () => handleSelectNode(isMulti ? [ALL_NODE] : null);

    const filterTree = (nodes, query) => {
        if (!query) return nodes;
        return nodes
            .map((node) => {
                const hit = node.name.toLowerCase().includes(query.toLowerCase());
                const children = node.children?.length ? filterTree(node.children, query) : [];
                if (hit || children.length) return { ...node, children };
                return null;
            })
            .filter(Boolean);
    };

    const filteredData = filterTree(data, searchText);

    const renderTree = (nodes) =>
        nodes.map((node) => (
            <TreeItem
                key={node.id}
                nodeId={String(node.id)}
                label={node.name}
                onLabelClick={(e) => {
                    e.preventDefault();
                    handleSelectNode(node);
                }}
            >
                {node.children?.length ? renderTree(node.children) : null}
            </TreeItem>
        ));

    const CustomArrowIcon = () => (
        <img src={icons.arrowDown} alt="arrowDown" className={classes.arrowDown} />
    );

    const CustomSearchIcon = () => (
        <img src={icons.search} alt="search" className={classes.searchIcon} />
    );

    const handleDeleteChip = (itemToDelete, event) => {
        event.stopPropagation(); 

        if (!Array.isArray(value)) return;

        const newValue = value.filter(item => item.id !== itemToDelete.id);

        if (newValue.length === 0) {
            onChange(null);
            onSelect?.(null);
        } else {
            onChange(newValue);
            onSelect?.(newValue);
        }
    };

    return (
        <>
            <Typography className={classes.title}>{label}</Typography>

            <ClickAwayListener onClickAway={() => setOpen(false)}>
                <div style={{ position: 'relative' }}>
                    {/* Ô input hiển thị giá trị */}
                    <TextField
                        fullWidth
                        variant="outlined"
                        size="small"
                        inputRef={ref}
                        onClick={() => setOpen((prev) => !prev)}
                        value=""
                        placeholder={Array.isArray(value) && value.length > 0 ? '' : 'Tất cả'}
                        className={`${classes.selectedDepartment} ${classesOverride.selectedDepartment || ''}`}
                        InputProps={{
                            readOnly: true,
                            startAdornment: Array.isArray(value) && value.length > 0 ? (
                                <div
                                    style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: 4,
                                        alignItems: 'center',
                                        flex: 1,
                                        maxWidth: '100%',
                                    }}
                                >
                                    {Array.isArray(value) && value.length > 0 && (
                                        value.map((item) => (
                                            <Chip
                                                key={item.id}
                                                label={item.name}
                                                size="small"
                                                onDelete={(e) => handleDeleteChip(item, e)}
                                                style={{
                                                    maxWidth: 200, 
                                                    textOverflow: 'ellipsis',
                                                    overflow: 'hidden',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            />
                                        ))
                                    )}
                                </div>
                                ) : null,
                            endAdornment: (
                                <InputAdornment position="end">
                                    {(isMulti ? value?.length > 0 : !!value) && (
                                        <IconButton
                                            size="small"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleClearSelection();
                                            }}
                                            style={{ marginRight: 6 }}
                                        >
                                            <CloseIcon fontSize="small" />
                                        </IconButton>
                                    )}
                                    <IconButton size="small" style={{ opacity: 0.5 }}>
                                        <CustomArrowIcon />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    {/* Dropdown Tree */}
                    {open && (
                        <Paper
                            style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                right: 0,
                                marginTop: 4,
                                zIndex: 10,
                                maxHeight: 400,
                                overflow: 'auto',
                                paddingRight: 10,
                            }}
                        >
                            {isLoading ? (
                                <div style={{ padding: 8, textAlign: 'center' }}>
                                    <CircularProgress size={24} />
                                </div>
                            ) : (
                                <>
                                        {/* <div
                                            onClick={handleSelectAll}
                                            style={{
                                                padding: '8px 12px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid rgba(0,0,0,0.06)',
                                                fontWeight: 500,
                                            }}
                                        >
                                            {ALL_NODE.name}
                                        </div> */}

                                    {/* Search */}
                                    <TextField
                                        placeholder="Nhập tên bộ phận"
                                        variant="outlined"
                                        size="small"
                                        fullWidth
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        style={{ margin: 8 }}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <IconButton size="small">
                                                        <CustomSearchIcon />
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    <TreeView
                                        defaultCollapseIcon={<ExpandMoreIcon />}
                                        defaultExpandIcon={<ChevronRightIcon />}
                                        expanded={expanded}
                                        onNodeToggle={handleToggle}
                                        className={classes.treeNode}
                                    >
                                        {renderTree(filteredData)}
                                    </TreeView>
                                </>
                            )}
                        </Paper>
                    )}
                </div>
            </ClickAwayListener>
        </>
    );
}
