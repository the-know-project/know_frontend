"use client";

import { useState } from "react";

const COLLECTION_DESCRIPTION_WORD_LIMIT = 3000;

function getInitialDescription(description: string) {
  const wordPattern = /\S+/g;
  let match: RegExpExecArray | null;
  let wordCount = 0;
  let cutoff = description.length;

  while ((match = wordPattern.exec(description)) !== null) {
    wordCount += 1;

    if (wordCount > COLLECTION_DESCRIPTION_WORD_LIMIT) {
      return {
        text: description.slice(0, cutoff),
        isTruncated: true,
      };
    }

    if (wordCount === COLLECTION_DESCRIPTION_WORD_LIMIT) {
      cutoff = wordPattern.lastIndex;
    }
  }

  return { text: description, isTruncated: false };
}

interface CollectionDescriptionProps {
  description: string | null | undefined;
}

export default function CollectionDescription({
  description,
}: CollectionDescriptionProps) {
  const fullDescription = description ?? "";
  const { text: initialDescription, isTruncated } =
    getInitialDescription(fullDescription);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <p className="font-body text-body-sm text-text-secondary mt-3 font-light whitespace-pre-wrap">
      {isExpanded ? fullDescription : initialDescription}
      {isTruncated && (
        <>
          {!isExpanded && "… "}
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((expanded) => !expanded)}
            className="text-action-surface focus-visible:ring-action-surface rounded-sm font-semibold hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            {isExpanded ? "View less" : "View more"}
          </button>
        </>
      )}
    </p>
  );
}
