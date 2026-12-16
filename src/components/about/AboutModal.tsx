import React from 'react';
import { ExternalLink, GitFork, Star, X } from 'lucide-react';
import { PROJECT_META } from '../../core/config/project';
import { useGitHubStats } from '../../core/hooks/useGitHubStats';
import { useTranslation } from '../../i18n/useTranslation';
import { BrandLogo } from '../BrandLogo';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { stars, forks } = useGitHubStats();

  if (!isOpen) return null;

  return (
    <div
      data-no-print
      className="fixed inset-0 z-50 bg-primary/40 flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-surface border border-outline-strong rounded flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-outline flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="font-mono text-mono-sm text-text-secondary border border-outline px-1.5 py-0.5 rounded-xs">
              {t('ui.about.title')}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('ui.about.close')}
            className="w-8 h-8 inline-flex items-center justify-center border border-outline rounded text-text-secondary hover:text-on-surface hover:border-outline-strong cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          <p className="text-body-md text-on-surface leading-relaxed">
            {t('ui.about.description')}
          </p>

          {(stars !== null || forks !== null) && (
            <div className="flex flex-wrap items-center gap-2">
              {stars !== null && (
                <a
                  href={PROJECT_META.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-muted border border-outline rounded font-mono text-mono-sm text-on-surface hover:border-outline-strong"
                >
                  <Star className="w-3.5 h-3.5 text-accent" />
                  <span>{t('ui.about.starsLabel')}</span>
                  <span className="font-semibold tabular-nums">{stars}</span>
                </a>
              )}
              {forks !== null && (
                <a
                  href={PROJECT_META.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-muted border border-outline rounded font-mono text-mono-sm text-on-surface hover:border-outline-strong"
                >
                  <GitFork className="w-3.5 h-3.5 text-text-secondary" />
                  <span>{t('ui.about.forksLabel')}</span>
                  <span className="font-semibold tabular-nums">{forks}</span>
                </a>
              )}
            </div>
          )}

          <div className="border border-outline rounded divide-y divide-outline">
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-4">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-text-secondary">
                {t('ui.about.authorLabel')}
              </span>
              <a
                href={PROJECT_META.authorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-body-sm font-medium text-on-surface hover:text-accent inline-flex items-center gap-1.5"
              >
                <span>{PROJECT_META.authorName}</span>
                <span className="font-mono text-mono-sm text-text-secondary">
                  ({PROJECT_META.authorHandle})
                </span>
              </a>
            </div>

            <div className="px-3.5 py-2.5 flex items-center justify-between gap-4">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-text-secondary">
                {t('ui.about.repositoryLabel')}
              </span>
              <a
                href={PROJECT_META.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-mono-md text-on-surface hover:text-accent inline-flex items-center gap-1"
              >
                <span>github.com/emersonart/Lino</span>
                <ExternalLink className="w-3.5 h-3.5 text-text-secondary" />
              </a>
            </div>

            <div className="px-3.5 py-2.5 flex items-center justify-between gap-4">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-text-secondary">
                {t('ui.about.licenseLabel')}
              </span>
              <a
                href={PROJECT_META.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-mono-md text-on-surface hover:text-accent"
              >
                {PROJECT_META.licenseName} · © {PROJECT_META.year} {PROJECT_META.authorName}
              </a>
            </div>
          </div>

          <p className="text-body-sm text-text-secondary">
            {t('ui.about.contributeHint')}
          </p>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-outline bg-surface-muted/50 flex flex-wrap items-center justify-between gap-2">
          <a
            href={PROJECT_META.issuesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 h-9 text-label-sm font-medium text-text-secondary hover:text-on-surface"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t('ui.about.reportIssue')}</span>
          </a>

          <div className="flex items-center gap-2">
            <a
              href={PROJECT_META.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 h-9 bg-surface text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong group"
            >
              <Star className="w-3.5 h-3.5 text-accent" />
              <span>{t('ui.about.starOnGithub')}</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 bg-primary text-on-primary rounded text-label-lg font-medium hover:bg-primary/90 cursor-pointer"
            >
              {t('ui.about.close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
