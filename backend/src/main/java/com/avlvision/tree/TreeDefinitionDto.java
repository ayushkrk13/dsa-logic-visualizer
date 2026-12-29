package com.avlvision.tree;

import java.util.List;

/** Definition, structural rules, characteristics, complexity, and worked examples for one tree formation. */
public record TreeDefinitionDto(
        String id,
        String name,
        String shortLabel,
        String tagline,
        String definition,
        List<String> rules,
        String searchComplexity,
        String insertComplexity,
        String deleteComplexity,
        String bestFor,
        boolean multiWay,
        boolean usesColors,
        boolean usesRotations,
        List<TreeExampleDto> examples,
        String emoji,
        String analogy,
        String meme,
        String heightBound,
        String rebalanceCost,
        String memoryProfile,
        List<String> pros,
        List<String> cons
) {
}
