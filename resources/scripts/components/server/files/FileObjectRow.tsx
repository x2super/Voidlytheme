import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileAlt, faFileArchive, faFileCode, faFileImport, faFolder } from '@fortawesome/free-solid-svg-icons';
import { encodePathSegments } from '@/helpers';
import { differenceInHours, format, formatDistanceToNow } from 'date-fns';
import React, { memo } from 'react';
import { FileObject } from '@/api/server/files/loadDirectory';
import FileDropdownMenu from '@/components/server/files/FileDropdownMenu';
import { ServerContext } from '@/state/server';
import { NavLink, useRouteMatch } from 'react-router-dom';
import tw from 'twin.macro';
import isEqual from 'react-fast-compare';
import SelectFileCheckbox from '@/components/server/files/SelectFileCheckbox';
import { usePermissions } from '@/plugins/usePermissions';
import { join } from 'pathe';
import { bytesToString } from '@/lib/formatters';
import { motion } from 'framer-motion';
import styles from './style.module.css';

const getFileVisual = (file: FileObject) => {
    if (!file.isFile) {
        return { icon: faFolder, colorClass: 'text-purple-400' };
    }
    if (file.isSymlink) {
        return { icon: faFileImport, colorClass: 'text-sky-400' };
    }
    const lower = file.name.toLowerCase();
    if (file.isArchiveType() || lower.endsWith('.jar')) {
        return { icon: faFileArchive, colorClass: 'text-amber-400' };
    }
    if (lower.endsWith('.yml') || lower.endsWith('.yaml')) {
        return { icon: faFileCode, colorClass: 'text-emerald-400' };
    }
    if (lower.endsWith('.json')) {
        return { icon: faFileCode, colorClass: 'text-yellow-300' };
    }
    if (lower.endsWith('.properties') || lower.endsWith('.txt') || lower.endsWith('.log')) {
        return { icon: faFileAlt, colorClass: 'text-sky-400' };
    }
    return { icon: faFileAlt, colorClass: 'text-neutral-400' };
};

const Clickable: React.FC<{ file: FileObject }> = memo(({ file, children }) => {
    const [canRead] = usePermissions(['file.read']);
    const [canReadContents] = usePermissions(['file.read-content']);
    const directory = ServerContext.useStoreState((state) => state.files.directory);

    const match = useRouteMatch();

    return (file.isFile && (!file.isEditable() || !canReadContents)) || (!file.isFile && !canRead) ? (
        <div className={styles.details}>{children}</div>
    ) : (
        <NavLink
            className={styles.details}
            to={`${match.url}${file.isFile ? '/edit' : ''}#${encodePathSegments(join(directory, file.name))}`}
        >
            {children}
        </NavLink>
    );
}, isEqual);

const FileObjectRow = ({ file, index = 0 }: { file: FileObject; index?: number }) => {
    const { icon, colorClass } = getFileVisual(file);

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.22,
                delay: Math.min(index * 0.035, 0.45),
                ease: [0.22, 1, 0.36, 1],
            }}
            className={styles.file_row}
            key={file.name}
            onContextMenu={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent(`pterodactyl:files:ctx:${file.key}`, { detail: e.clientX }));
            }}
        >
            <SelectFileCheckbox name={file.name} />
            <Clickable file={file}>
                <div css={tw`flex-none ml-6 mr-4 text-lg pl-3`} className={colorClass}>
                    <FontAwesomeIcon icon={icon} />
                </div>
                <div css={tw`flex-1 truncate`}>{file.name}</div>
                {file.isFile && <div css={tw`w-1/6 text-right mr-4 hidden sm:block`}>{bytesToString(file.size)}</div>}
                <div css={tw`w-1/5 text-right mr-4 hidden md:block`} title={file.modifiedAt.toString()}>
                    {Math.abs(differenceInHours(file.modifiedAt, new Date())) > 48
                        ? format(file.modifiedAt, 'MMM do, yyyy h:mma')
                        : formatDistanceToNow(file.modifiedAt, { addSuffix: true })}
                </div>
            </Clickable>
            <FileDropdownMenu file={file} />
        </motion.div>
    );
};

export default memo(FileObjectRow, (prevProps, nextProps) => {
    /* eslint-disable @typescript-eslint/no-unused-vars */
    const { isArchiveType, isEditable, ...prevFile } = prevProps.file;
    const { isArchiveType: nextIsArchiveType, isEditable: nextIsEditable, ...nextFile } = nextProps.file;
    /* eslint-enable @typescript-eslint/no-unused-vars */

    return prevProps.index === nextProps.index && isEqual(prevFile, nextFile);
});
