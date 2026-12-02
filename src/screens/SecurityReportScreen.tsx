import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { ShieldAlert, ShieldCheck, AlertTriangle, RefreshCw, KeyRound, CheckCircle2, ChevronRight } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CollapsingGlassHeader } from '../components/glass/CollapsingGlassHeader';
import { GlassCard } from '../components/glass/GlassCard';
import { useTheme } from '../theme/ThemeContext';
import { useVault } from '../security/VaultContext';
import { VaultEntry } from '../types';

interface SecurityReportScreenProps {
  onSelectEntry: (entry: VaultEntry) => void;
}

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export const SecurityReportScreen: React.FC<SecurityReportScreenProps> = ({ onSelectEntry }) => {
  const { colors, typography } = useTheme();
  const { securityAudit, entries } = useVault();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'ios' ? 44 : 24);

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: event => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 85) return colors.success;
    if (score >= 65) return colors.warning;
    return colors.destructive;
  };

  const getScoreLabel = (score: number) => {
    if (score >= 85) return 'Vault is Solid';
    if (score >= 65) return 'Action Recommended';
    return 'Immediate Attention Required';
  };

  return (
    <View style={styles.container}>
      <CollapsingGlassHeader
        title="Security Audit"
        scrollY={scrollY}
      />

      <AnimatedScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scrollContent, { paddingTop: topInset + 54 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Large Title Area (In Scroll Flow - Zero Overlap) */}
        <View style={styles.largeTitleArea}>
          <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>Security Audit</Text>
          <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
            Vulnerability & hygiene analysis
          </Text>
        </View>

        {/* Overall Security Health Score Card */}
        <GlassCard style={styles.scoreCard} contentStyle={styles.scoreCardContent} radius={32} borderHighlight>
          <View style={styles.scoreCircleWrapper}>
            <View
              style={[
                styles.scoreCircle,
                {
                  borderColor: getScoreColor(securityAudit.score),
                  backgroundColor: colors.cardBackground,
                },
              ]}
            >
              <Text style={[typography.largeTitle, styles.scoreNumber, { color: getScoreColor(securityAudit.score) }]}>
                {securityAudit.score}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>HEALTH SCORE</Text>
            </View>
          </View>

          <Text style={[typography.title2, styles.scoreHeadline, { color: colors.textPrimary }]}>
            {getScoreLabel(securityAudit.score)}
          </Text>

          <Text style={[typography.footnote, styles.scoreSubtext, { color: colors.textSecondary }]}>
            {securityAudit.issues.length === 0
              ? 'All passwords in your vault meet recommended entropy standards and have unique seeds.'
              : `${securityAudit.issues.length} potential security concerns identified across ${securityAudit.totalEntries} accounts.`}
          </Text>
        </GlassCard>

        {/* 4-Grid Breakdown Cards */}
        <View style={styles.gridRow}>
          {/* Weak Passwords */}
          <GlassCard style={styles.gridCard} contentStyle={styles.gridCardContent} radius={20}>
            <View style={[styles.gridIconWrap, { backgroundColor: colors.destructiveGlass }]}>
              <AlertTriangle size={18} color={colors.destructive} />
            </View>
            <Text style={[typography.title1, styles.gridCount, { color: colors.textPrimary }]}>
              {securityAudit.weakCount}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Weak Passwords</Text>
          </GlassCard>

          {/* Reused Passwords */}
          <GlassCard style={styles.gridCard} contentStyle={styles.gridCardContent} radius={20}>
            <View style={[styles.gridIconWrap, { backgroundColor: colors.warningGlass }]}>
              <RefreshCw size={18} color={colors.warning} />
            </View>
            <Text style={[typography.title1, styles.gridCount, { color: colors.textPrimary }]}>
              {securityAudit.reusedCount}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Reused Passwords</Text>
          </GlassCard>
        </View>

        <View style={styles.gridRow}>
          {/* Old Passwords */}
          <GlassCard style={styles.gridCard} contentStyle={styles.gridCardContent} radius={20}>
            <View style={[styles.gridIconWrap, { backgroundColor: colors.accentGlass }]}>
              <KeyRound size={18} color={colors.accent} />
            </View>
            <Text style={[typography.title1, styles.gridCount, { color: colors.textPrimary }]}>
              {securityAudit.oldPasswordCount}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Older than 90d</Text>
          </GlassCard>

          {/* Missing 2FA */}
          <GlassCard style={styles.gridCard} contentStyle={styles.gridCardContent} radius={20}>
            <View style={[styles.gridIconWrap, { backgroundColor: colors.pillBackground }]}>
              <ShieldCheck size={18} color={colors.textSecondary} />
            </View>
            <Text style={[typography.title1, styles.gridCount, { color: colors.textPrimary }]}>
              {securityAudit.missing2faCount}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Missing 2FA</Text>
          </GlassCard>
        </View>

        {/* Detailed Issues List */}
        <View style={styles.issuesSection}>
          <Text style={[typography.headline, styles.sectionTitle, { color: colors.textPrimary }]}>
            Recommended Actions
          </Text>

          {securityAudit.issues.length > 0 ? (
            <GlassCard style={styles.issuesCard} radius={24} contentStyle={{ padding: 0 }}>
              {securityAudit.issues.map((issue, idx) => {
                const affectedEntry = entries.find(e => e.id === issue.entryId);
                if (!affectedEntry) return null;

                return (
                  <Pressable
                    key={idx}
                    onPress={() => onSelectEntry(affectedEntry)}
                    style={[
                      styles.issueRow,
                      idx < securityAudit.issues.length - 1 && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: colors.separator,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`${issue.message}. Tap to review.`}
                  >
                    <View style={styles.issueIconWrap}>
                      {issue.type === 'weak' ? (
                        <AlertTriangle size={18} color={colors.destructive} />
                      ) : issue.type === 'reused' ? (
                        <RefreshCw size={18} color={colors.warning} />
                      ) : (
                        <ShieldAlert size={18} color={colors.accent} />
                      )}
                    </View>

                    <View style={styles.issueContent}>
                      <Text style={[typography.headline, { color: colors.textPrimary }]} numberOfLines={1}>
                        {affectedEntry.title}
                      </Text>
                      <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 2 }]}>
                        {issue.message}
                      </Text>
                    </View>

                    <ChevronRight size={18} color={colors.textTertiary} />
                  </Pressable>
                );
              })}
            </GlassCard>
          ) : (
            <GlassCard style={styles.cleanCard} radius={24}>
              <CheckCircle2 size={36} color={colors.success} />
              <Text style={[typography.headline, { color: colors.textPrimary, marginTop: 12 }]}>
                No Vulnerabilities Found
              </Text>
              <Text style={[typography.footnote, { color: colors.textSecondary, textAlign: 'center', marginTop: 4 }]}>
                Great job! All your stored credentials meet high security standards.
              </Text>
            </GlassCard>
          )}
        </View>
      </AnimatedScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 150,
    paddingHorizontal: 20,
  },
  largeTitleArea: {
    paddingBottom: 16,
  },
  scoreCard: {
    marginBottom: 16,
  },
  scoreCardContent: {
    padding: 24,
    alignItems: 'center',
  },
  scoreCircleWrapper: {
    marginVertical: 12,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontWeight: '800',
    fontSize: 38,
  },
  scoreHeadline: {
    textAlign: 'center',
    marginTop: 8,
  },
  scoreSubtext: {
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  gridCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  gridCardContent: {
    padding: 16,
    alignItems: 'center',
  },
  gridIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  gridCount: {
    fontWeight: '700',
    marginBottom: 2,
  },
  issuesSection: {
    marginTop: 14,
  },
  sectionTitle: {
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  issuesCard: {
    overflow: 'hidden',
  },
  issueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  issueIconWrap: {
    marginRight: 12,
  },
  issueContent: {
    flex: 1,
  },
  cleanCard: {
    padding: 32,
    alignItems: 'center',
  },
});
